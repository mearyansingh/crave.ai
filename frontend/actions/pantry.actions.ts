'use server'

import { freePantryScans, proTierLimit } from "@/lib/arcjet";
import { checkUser } from "@/lib/checkUser";
import { request } from "@arcjet/next";
import { GoogleGenerativeAI } from "@google/generative-ai";

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY environment variable is not set");
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Helper for Strapi Headers
const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${STRAPI_API_TOKEN}`
});

// Scan image with Gemini Vision
export async function scanPantryImage(formData: FormData) {
  try {
    const user = await checkUser();
    if (!user) throw new Error("User not authenticated");

    const isPro = user.subscriptionTier === "pro";
    const arcjetClient = isPro ? proTierLimit : freePantryScans;
    // Crete a request object for Arcjet
    const req = await request()

    const decision = await arcjetClient.protect(req, {
      userId: user?.clerkId,
      requested: 1 // Deduct 5 tokens from the bucket
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        throw new Error(
          `Monthly scan limits reached. ${isPro ? "Please contact support if need more scans." : "Upgrade to Pro for unlimited scans."}`
        )
      }
      throw new Error("Request denied by security system");
    }

    const imageFile = formData.get("image") as File;
    if (!imageFile) throw new Error("No image file provided");

    // convert image to base64
    // const imageBase64 = await imageFile.arrayBuffer();
    // const imageBuffer = Buffer.from(imageBase64);
    const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
    const imageBase64String = imageBuffer.toString("base64");

    const model = genAI.getGenerativeModel({
      // model: "gemini-2.5-flash-lite"
      model: "gemini-3-flash-preview"
    })

    const prompt = `You are a professional chef and ingredient recognition expert. Analyze this image of a pantry/fridge and identify all visible food ingredients.
    Return ONLY a valid JSON array with this exact structure (no markdown, no explanations):
    [
      {
        "name": "ingredient name",
        "quantity": "estimated quantity with unit",
        "confidence": 0.95
      }
    ]

    Rules:
    - Only identify food ingredients (not containers, utensils, or packaging)
    - Be specific (e.g., "Cheddar Cheese" not just "Cheese")
    - Estimate realistic quantities (e.g., "3 eggs", "1 cup milk", "2 tomatoes")
    - Confidence should be 0.7-1.0 (omit items below 0.7)
    - Maximum 20 items
    - Common pantry staples are acceptable (salt, pepper, oil)
    `;

    const result = await model.generateContent([prompt, {
      inlineData: {
        mimeType: imageFile.type,
        data: imageBase64String
      }
    }])

    const response = await result.response;
    const text = response.text()

    let ingredients;

    try {
      const cleanText = text
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      ingredients = JSON.parse(cleanText);
    } catch (error) {
      console.error("Failed to parse Gemine response:", text);
      throw new Error("Failed to parse ingredients. Please try again.");
    }

    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      throw new Error("No ingredients detected in the image. Please try with a clearer image.");
    }

    return {
      success: true,
      ingredients: ingredients.slice(0, 20),
      scanLimit: isPro ? "unlimited" : 10,
      message: `Found & identified ${ingredients.length} ingredients.`
    }

  } catch (error) {
    console.error("Error scanning pantry image:", error)
    throw new Error(error instanceof Error ? error.message : String("failed to scan the image"))
  }
}

// Save ingredients to pantry
export async function saveToPantry(formData: FormData) {
  try {
    const user = await checkUser();
    if (!user) {
      throw new Error("User not authenticated");
    }

    // const ingredientsJson = formData.get("ingredients");
    // const ingredients = JSON.parse(ingredientsJson) as string);
    const ingredients = JSON.parse(formData.get("ingredients") as string);

    if (!ingredients || ingredients.length === 0) {
      throw new Error("No ingredients to save");
    }

    // Create pantry items in Strapi
    const savedItems = []

    for (const ingredient of ingredients) {
      const response = await fetch(`${STRAPI_URL}/api/pantry-items`, {
        method: "POST",
        // headers: {
        //   "Content-Type": "application/json",
        //   Authorization: `Bearer ${STRAPI_API_TOKEN}`
        // },
        headers: getHeaders(),
        body: JSON.stringify({
          data: {
            name: ingredient.name,
            quantity: ingredient.quantity,
            imgUrl: "",
            owner: user.id
          }
        })
      })

      if (response.ok) {
        const data = await response.json();
        savedItems.push(data.data);
      }
    }

    return {
      success: true,
      savedItems,
      message: `Saved ${savedItems.length} items to your pantry.`
    }
  } catch (error: any) {
    console.error("Error saving to pantry:", error)
    throw new Error(error.message || "failed to save to pantry")
  }
}

// Add pantry item manually
export async function addPantryItemManually(formData: FormData) {
  try {
    const user = await checkUser();
    if (!user) throw new Error("User not authenticated");

    const name = formData.get("name") as string;
    const quantity = formData.get("quantity") as string;

    if (!name || !quantity) {
      throw new Error("Name and quantity are required")
    }

    const response = await fetch(`${STRAPI_URL}/api/pantry-items`, {
      method: "POST",
      // headers: {
      //   "Content-Type": "application/json",
      //   Authorization: `Bearer ${STRAPI_API_TOKEN}`
      // },
      headers: getHeaders(),
      body: JSON.stringify({
        data: {
          name: name.trim(),
          quantity: quantity.trim(),
          imgUrl: "",
          owner: user.id
        }
      })
    })
    if (!response.ok) {
      const errorText = await response.text()
      console.error("Failed to add item to pantry:", errorText)
      throw new Error("Failed to add item to pantry.")
    }

    const data = await response.json();
    return {
      success: true,
      Item: data.data,
      message: `Added ${name} to your pantry.`
    }
  } catch (error) {
    console.error("Error adding item to pantry:", error)
    throw new Error(error instanceof Error ? error.message : "failed to add item to pantry")
  }
}

export async function fetchPantryItems() {
  try {
    const user = await checkUser();
    if (!user) throw new Error("User not authenticated");

    const response = await fetch(
      `${STRAPI_URL}/api/pantry-items?filters[owner][id][$eq]=${user.id}&sort=createdAt:desc`,
      {
        headers: {
          Authorization: `Bearer ${STRAPI_API_TOKEN}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch pantry items");
    }
    const data = await response.json();
    const isPro = user.subscriptionTier === "pro";

    return {
      success: true,
      items: data.data || [],
      scansLimit: isPro ? "unlimited" : 10,
    };
  } catch (error) {
    console.error("Error fetching pantry:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to load pantry");
  }
}

// Delete pantry item
export async function deletePantryItem(formData: FormData) {
  try {
    const user = await checkUser();
    if (!user) throw new Error("User not authenticated");

    const itemId = formData.get("itemId");
    const response = await fetch(`${STRAPI_URL}/api/pantry-items/${itemId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${STRAPI_API_TOKEN}`,
      },
    });

    if (!response.ok) throw new Error("Failed to delete item");

    return {
      success: true,
      message: "Item removed from pantry!",
    };
  } catch (error: any) {
    console.error("Error deleting item:", error);
    throw new Error(error.message || "Failed to delete pantry item");
  }
}

// Update pantry item
export async function updatePantryItem(formData: FormData) {
  try {
    const user = await checkUser();
    if (!user) throw new Error("User not authenticated");

    const itemId = formData.get("itemId");
    const name = formData.get("name");
    const quantity = formData.get("quantity");

    const response = await fetch(`${STRAPI_URL}/api/pantry-items/${itemId}`, {
      method: "PUT",
      // headers: {
      //   "Content-Type": "application/json",
      //   Authorization: `Bearer ${STRAPI_API_TOKEN}`,
      // },
      headers: getHeaders(),
      body: JSON.stringify({
        data: {
          name,
          quantity,
        },
      }),
    });

    if (!response.ok) throw new Error("Failed to update pantry item");

    const data = await response.json();

    return {
      success: true,
      item: data.data,
      message: "Pantry item updated successfully!",
    };
  } catch (error: any) {
    console.error("Error updating item:", error);
    throw new Error(error.message || "Failed to update pantry item");
  }
}
