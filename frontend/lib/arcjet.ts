import arcjet, { shield, tokenBucket, detectBot } from "@arcjet/next";

export const aj = arcjet({
  key: process.env.NEXT_PUBLIC_ARCJET_KEY!, // Get your site key from https://app.arcjet.com
  rules: [
    // Shield protects your app from common attacks e.g. SQL injection
    shield({ mode: "LIVE" }),
    // Create a bot detection rule
    // Block all bots except the following
    detectBot({
      mode: "LIVE",
      allow: [
        "CATEGORY:SEARCH_ENGINE", // Google, Bing, etc
        "CATEGORY:PREVIEW", // Link previews e.g. Slack, Discord
        // Uncomment to allow these other common bot categories
        // See the full list at https://arcjet.com/bot-list
        //"CATEGORY:MONITOR", // Uptime monitoring services
      ],
    }),
  ],
});

//Free tier pantry scan limits (10 scans / month)
//Free tier pantry meal recommendations (5 / month)

export const freePantryScans = aj.withRule(
  // Create a token bucket rate limit. Other algorithms are supported.
  tokenBucket({
    mode: 'LIVE',
    // Tracked by IP address by default, but this can be customized
    characteristics: ['userId'],
    //characteristics: ["ip.src"],
    refillRate: 10, // Refill 10 tokens per interval
    interval: '30d', // Refill every 30day
    capacity: 10,
  })
)

export const freeMealRecommendations = aj.withRule(
  tokenBucket({
    mode: 'LIVE',
    characteristics: ['userId'],
    refillRate: 5,
    interval: '30d',
    capacity: 5,
  })
)

// Pro tier - effectively unlimited (very high limits  )
// 1000 requests per day should be more than enough for any reasonable usage
export const proTierLimit = aj.withRule(
  tokenBucket({
    mode: 'LIVE',
    characteristics: ['userId'],
    refillRate: 1000,
    interval: '1d',
    capacity: 1000,
  })
)
