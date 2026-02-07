'use server'

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

export async function fetchRecipeOfTheDay() {
  try {
    const res = await fetch(`${BASE_URL}/random.php`, { next: { revalidate: 86400 } }); // Revalidate every 24 hours

    if (!res.ok) {
      throw new Error('Failed to fetch Recipe of the Day');
    }
    const data = await res.json();
    return {
      success: true,
      recipe: data.meals[0] || []
    }
  } catch (error) {
    console.error('Error fetching Recipe of the Day:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error fetching Recipe of the Day';
    throw new Error(errorMessage);
  }
}

export async function fetchCategories() {
  try {
    const res = await fetch(`${BASE_URL}/list.php?c=list`, { next: { revalidate: 604800 } }); // Revalidate every 1 week (rarely changes)

    if (!res.ok) {
      throw new Error('Failed to fetch Categories');
    }
    const data = await res.json();
    return {
      success: true,
      categories: data?.meals || []
    }
  } catch (error) {
    console.error('Error fetching Categories:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error fetching Categories';
    throw new Error(errorMessage);
  }
}

export async function fetchAreas() {
  try {
    const res = await fetch(`${BASE_URL}/list.php?a=list`, { next: { revalidate: 604800 } }); // Revalidate every 1 week (rarely changes)

    if (!res.ok) {
      throw new Error('Failed to fetch Areas');
    }
    const data = await res.json();
    return {
      success: true,
      areas: data.meals || []
    }
  } catch (error) {
    console.error('Error fetching Areas:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error fetching Areas';
    throw new Error(errorMessage);
  }
}

export async function fetchMealsByCategory(category: string) {
  try {
    const res = await fetch(`${BASE_URL}/filter.php?c=${category}`, { next: { revalidate: 86400 } }); // Revalidate every 1 week (rarely changes)

    if (!res.ok) {
      throw new Error('Failed to fetch Meals by Category');
    }
    const data = await res.json();
    return {
      success: true,
      meals: data.meals || [],
      category
    }
  } catch (error) {
    console.error('Error fetching Meals by Category:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error fetching Meals by Category';
    throw new Error(errorMessage);
  }
}

export async function fetchMealsByArea(area: string) {
  try {
    const res = await fetch(`${BASE_URL}/filter.php?a=${area}`, { next: { revalidate: 86400 } }); // Revalidate every 1 week (rarely changes)

    if (!res.ok) {
      throw new Error('Failed to fetch Meals by Area');
    }
    const data = await res.json();
    return {
      success: true,
      meals: data.meals || [],
      area
    }
  } catch (error) {
    console.error('Error fetching Meals by Area:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error fetching Meals by Area';
    throw new Error(errorMessage);
  }
}

export async function fetchMealById(mealId: string) {
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`,
    { cache: "no-store" }
  );
  const data = await res.json();
  return data.meals[0];
}