import type {ClassifierVersion} from './classifierVersion';

/**
 * The classifier version every app ships with, and falls back to when it can't reach the server or
 * the server's active version doesn't fit (CLS-2). Written by `npm run classify:bundle` (CLS-8),
 * which copies the server's active version here before a release; never edit it by hand.
 */
export const bundledClassifierVersion: ClassifierVersion = {
  "schema": 1,
  "id": "v5",
  "parent": "v4",
  "textModel": "potion-32m",
  "createdAt": "2026-11-30T16:16:03.563Z",
  "notes": "v4 as it was measured. The server dropped the YouTube channels and YouTube's own categories from every version it saved (fixed 2026-11-30), so v2, v3 and v4 hold neither; this is cls23-youtube-categories with both: the known-sites list, 206 channels, and Education and Science & Technology videos Educational.",
  "anchors": {
    "eduval_task": [
      "email app – inbox",
      "online document editor – new document",
      "notes and workspace app – home",
      "task manager – today's to-do list",
      "calendar app – weekly schedule view",
      "project management board – tasks",
      "team messaging app – channels",
      "email and calendar – inbox",
      "how to set up two-factor authentication",
      "reset your password – account settings",
      "install and configure a code editor on Windows",
      "online retailer – today's deals and discounts",
      "branded sneakers – buy online, free shipping",
      "latest smartphone – price, specs, and reviews",
      "popular building toy set – in stock, add to cart",
      "50% off sitewide – limited time sale",
      "your shopping cart – 3 items – checkout",
      "handmade marketplace – unique gifts and crafts",
      "grocery store – order online for pickup",
      "promo code – use at checkout for discount",
      "compare prices on laptops – price comparison site"
    ],
    "eduval_educational": [
      "how does photosynthesis work? – online learning",
      "introduction to calculus – free university course",
      "the history of the Roman Empire – encyclopedia article",
      "how to draw anime characters – step-by-step tutorial",
      "what is machine learning? – explained for beginners",
      "DIY watercolor painting techniques for kids",
      "understanding the constitution – civics lesson plan",
      "the solar system – space science reference",
      "learn a new language in 30 days – language learning app",
      "biology study guide – cell division and genetics",
      "poetry analysis: a classic poem explained",
      "how to write a research paper – academic writing guide",
      "kids TV show – counting and letters for toddlers",
      "educational games for kids – science and math",
      "learn to read app – kindergarten level",
      "story time for kids – read aloud picture books",
      "how do rainbows form? – science for kids",
      "learn to count to 100 – fun educational video for children",
      "phonics song – letters and sounds for preschoolers",
      "amazing animal facts – kids nature magazine",
      "kids cooking class – how to make pancakes",
      "why is the sky blue? – science explained for kids",
      "puberty: how your body changes – health for kids and teens",
      "sexual health and contraception – clinic information",
      "the human reproductive system – biology reference",
      "sex education lesson plan – consent and healthy relationships",
      "penis and testicle health – men's health guide",
      "vaginal infections: symptoms and treatment – medical encyclopedia",
      "senate passes spending bill amid budget standoff – wire report",
      "live updates: earthquake strikes coastal region",
      "investigation: how tech companies harvest your data – news report",
      "global climate summit ends with landmark agreement – international news",
      "op-ed: why the economy needs structural reform",
      "fact check: viral claim about vaccine safety",
      "city council votes on new housing policy – local news",
      "press release: health agency approves new diabetes treatment",
      "analysis: what the election results mean for foreign policy",
      "breaking: prime minister announces surprise resignation",
      "court blocks state age-verification law for adult websites – news report",
      "subscription platform for adult creators reports record revenue – business news"
    ],
    "eduval_fun": [
      "official trailer – new superhero blockbuster movie",
      "popular singer – new music video (official)",
      "try not to laugh – funniest animal moments",
      "survival sandbox game – let's play episode 12",
      "popular sci-fi drama – season 5 full episode recap",
      "pro basketball highlights – best dunks of the week",
      "cute puppies and kittens compilation 2024",
      "stand-up comedy special – full show",
      "top 10 video games of the year",
      "watch free movies online – streaming tonight",
      "kids animated rescue adventure – full episode",
      "kids family animated show – camping trip full episode",
      "classic kids cartoon – season 4 full episodes",
      "kids toddler cartoon – muddy puddles episode",
      "animated adventure movie for kids – full film",
      "kids online gaming platform – funny moments with friends",
      "multiplayer party game – family gameplay video",
      "kids animated friendship show – new episode",
      "kids nursery rhymes and songs – toddler music video",
      "kids sandbox building game – building a giant castle"
    ],
    "eduval_junk": [
      "50 memes that broke the internet this week",
      "you won't believe what happened next",
      "10 shocking secrets celebrities don't want you to know",
      "which celebrity just had a major meltdown",
      "I tried the viral challenge and here's what happened",
      "wait for the end 😱 viral dance compilation",
      "this one weird hack is blowing up right now",
      "trending fails and cringe moments of the week",
      "celebrity drama nobody saw coming",
      "mindless scrolling funny videos compilation",
      "spend $10,000 on mystery toy boxes – kids unboxing",
      "kids try a candy challenge – gone wrong",
      "kid opens 100 surprise eggs in 24 hours!!",
      "this slime recipe will blow your mind (gone wrong)",
      "I bought every toy in the store and gave them away",
      "kids overnight in a trampoline park – not allowed!"
    ]
  },
  "keywordRules": [
    {
      "label": "task",
      "rules": [
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "email",
            "document",
            "write",
            "docs",
            "notes",
            "calendar",
            "todo",
            "task",
            "reminder",
            "schedule",
            "plan",
            "organize",
            "organizer",
            "productivity",
            "inbox",
            "outlook",
            "gmail",
            "yahoo mail",
            "hotmail",
            "to-do list",
            "task manager",
            "calendar app",
            "email client",
            "productivity tool",
            "protonmail"
          ],
          "fields": [
            "title",
            "text",
            "url"
          ],
          "caseSensitive": false,
          "weight": 1,
          "wholeWord": true
        },
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "add to cart",
            "buy now",
            "deal of the day"
          ],
          "fields": [
            "title",
            "text",
            "url"
          ],
          "negate": true,
          "caseSensitive": false,
          "wholeWord": true
        }
      ]
    },
    {
      "label": "educational",
      "rules": [
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "edu",
            "learn",
            "course",
            "school",
            "wiki",
            "library",
            "research",
            "academic",
            "wikipedia",
            "how-to",
            "DIY",
            "study",
            "university",
            "college",
            "class",
            "lesson",
            "reading",
            "tutorial",
            "instruct",
            "teach",
            "training",
            "workshop",
            "seminar",
            "webinar",
            "curriculum",
            "syllabus",
            "academic",
            "scholarship",
            "degree",
            "diploma",
            "certificate",
            "khanacademy",
            "coursera",
            "tips",
            "tricks",
            "guide",
            "explain",
            "explanation",
            "define",
            "definition",
            "online course",
            "study guide",
            "lesson plan",
            "academic journal",
            "open university"
          ],
          "fields": [
            "title",
            "text",
            "url"
          ],
          "caseSensitive": false,
          "weight": 2,
          "wholeWord": true
        },
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "trailer",
            "episode",
            "playlist"
          ],
          "fields": [
            "title"
          ],
          "negate": true,
          "caseSensitive": false,
          "wholeWord": true
        }
      ]
    },
    {
      "label": "entertainment",
      "rules": [
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "game",
            "fun",
            "movie",
            "music",
            "video",
            "tv",
            "show",
            "series",
            "film",
            "entertainment",
            "streaming",
            "netflix",
            "hulu",
            "spotify",
            "youtube",
            "twitch",
            "vimeo",
            "dailymotion",
            "video game",
            "music video",
            "tv show",
            "film series",
            "streaming service",
            "minecraft",
            "fortnite",
            "call of duty",
            "league of legends",
            "among us",
            "roblox",
            "sports",
            "game",
            "team",
            "score",
            "match",
            "tournament",
            "league",
            "player",
            "coach",
            "athlete",
            "football",
            "soccer",
            "basketball",
            "baseball",
            "hockey",
            "tennis",
            "golf",
            "cricket",
            "rugby",
            "olympics",
            "nba",
            "nfl",
            "mlb",
            "nhl",
            "fifa",
            "espn",
            "bleacher report",
            "sky sports",
            "sportscenter",
            "sports news",
            "live score"
          ],
          "fields": [
            "title",
            "text",
            "url"
          ],
          "caseSensitive": false,
          "weight": 3,
          "wholeWord": true
        },
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "trailer",
            "review",
            "episode",
            "season",
            "playlist",
            "let's play"
          ],
          "fields": [
            "title",
            "text"
          ],
          "caseSensitive": false,
          "weight": 2,
          "wholeWord": true
        }
      ]
    },
    {
      "label": "news",
      "rules": [
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "news",
            "report",
            "journal",
            "media",
            "press",
            "headline",
            "breaking",
            "cnn",
            "bbc",
            "reuters",
            "apnews",
            "nytimes",
            "guardian",
            "washingtonpost",
            "npr",
            "breaking news",
            "news report",
            "press release",
            "news media",
            "opinion piece"
          ],
          "fields": [
            "title",
            "text",
            "url"
          ],
          "caseSensitive": false,
          "weight": 1,
          "wholeWord": true
        },
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "live updates",
            "op-ed",
            "editorial",
            "investigation",
            "newsroom",
            "fact check"
          ],
          "fields": [
            "title",
            "text"
          ],
          "caseSensitive": false,
          "weight": 1,
          "wholeWord": true
        },
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "one weird trick",
            "miracle cure",
            "you won't believe"
          ],
          "fields": [
            "title",
            "text"
          ],
          "negate": true,
          "caseSensitive": false,
          "weight": 1,
          "wholeWord": true
        }
      ]
    },
    {
      "label": "shopping",
      "rules": [
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "shop",
            "buy",
            "sale",
            "store",
            "amazon",
            "ebay",
            "etsy",
            "walmart",
            "target",
            "online shopping",
            "shopping cart",
            "discount code",
            "price match"
          ],
          "fields": [
            "title",
            "text",
            "url"
          ],
          "caseSensitive": false,
          "weight": 1,
          "wholeWord": true
        },
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "add to cart",
            "free shipping",
            "in stock",
            "buy now",
            "deal of the day",
            "promo code",
            "checkout",
            "returns policy",
            "price drop"
          ],
          "fields": [
            "title",
            "text"
          ],
          "caseSensitive": false,
          "weight": 1,
          "wholeWord": true
        }
      ]
    },
    {
      "label": "junk",
      "rules": [
        {
          "type": "contains",
          "operator": "or",
          "values": [
            "foxnews",
            "breitbart",
            "youtube.com/shorts",
            "buzzfeed",
            "infowars",
            "dailymail",
            "nationalenquirer",
            "fox news"
          ],
          "fields": [
            "url",
            "title",
            "text"
          ],
          "caseSensitive": false,
          "weight": 6,
          "wholeWord": true
        }
      ]
    }
  ],
  "entityRules": [
    {
      "label": "task",
      "domains": [
        "kindredly.ai"
      ],
      "note": "Kindredly"
    },
    {
      "label": "social",
      "domains": [
        "news.ycombinator.com"
      ],
      "titleContains": [
        "hacker news"
      ],
      "note": "Hacker News"
    },
    {
      "label": "educational",
      "domains": [
        "developer.mozilla.org"
      ],
      "note": "MDN"
    },
    {
      "label": "educational",
      "domains": [
        "3blue1brown.com"
      ],
      "urlContains": [
        "youtube.com/@3blue1brown"
      ],
      "titleContains": [
        "3blue1brown"
      ],
      "note": "3Blue1Brown"
    },
    {
      "label": "educational",
      "domains": [
        "veritasium.com"
      ],
      "urlContains": [
        "youtube.com/@veritasium"
      ],
      "titleContains": [
        "veritasium"
      ],
      "note": "Veritasium"
    },
    {
      "label": "entertainment",
      "urlContains": [
        "youtube.com/@mrbeast",
        "youtube.com/mrbeast"
      ],
      "titleContains": [
        "mrbeast"
      ],
      "textContains": [
        "mrbeast"
      ],
      "note": "MrBeast"
    },
    {
      "label": "satire",
      "domains": [
        "theonion.com",
        "babylonbee.com",
        "thebeaverton.com",
        "waterfordwhispersnews.com"
      ],
      "titleContains": [
        "the onion",
        "babylon bee",
        "the beaverton",
        "waterford whispers"
      ],
      "note": "Satire site"
    }
  ],
  "siteDefaults": [
    {
      "label": "YouTube Shorts",
      "domains": [
        "youtube.com"
      ],
      "pathPrefixes": [
        "/shorts"
      ],
      "eduValue": "eduval_junk",
      "intent": "intent_play",
      "sourceNote": "YouTube Shorts pages default to Junk unless a stronger category already exists.",
      "alwaysApply": true
    },
    {
      "label": "Netflix",
      "domains": [
        "netflix.com"
      ],
      "eduValue": "eduval_fun",
      "intent": "intent_play",
      "sourceNote": "Netflix pages default to Entertainment unless a stronger category already exists."
    },
    {
      "label": "Prime Video",
      "domains": [
        "primevideo.com",
        "amazonvideo.com"
      ],
      "eduValue": "eduval_fun",
      "intent": "intent_play",
      "sourceNote": "Prime Video pages default to Entertainment unless a stronger category already exists."
    },
    {
      "label": "Prime Video",
      "domains": [
        "amazon.com"
      ],
      "pathPrefixes": [
        "/gp/video"
      ],
      "eduValue": "eduval_fun",
      "intent": "intent_play",
      "sourceNote": "Prime Video pages default to Entertainment unless a stronger category already exists."
    },
    {
      "label": "Amazon",
      "domains": [
        "amazon.com"
      ],
      "eduValue": "eduval_task",
      "intent": "intent_task",
      "sourceNote": "Amazon pages default to Task unless a stronger category already exists."
    },
    {
      "label": "Video in Kindredly",
      "domains": [
        "kindredly.ai",
        "thetaset.com"
      ],
      "pathPrefixes": [
        "/media/"
      ],
      "eduValue": "eduval_fun",
      "intent": "intent_play",
      "sourceNote": "Video played in Kindredly defaults to Entertainment unless a stronger category already exists."
    },
    {
      "label": "Kindredly",
      "domains": [
        "kindredly.ai",
        "thetaset.com"
      ],
      "eduValue": "eduval_task",
      "intent": "intent_task",
      "sourceNote": "Kindredly app usage defaults to Task-related unless a stronger category already exists."
    },
    {
      "label": "Reddit",
      "domains": [
        "reddit.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Reddit is a social feed: Junk (founder, 2026-11-11)."
    },
    {
      "label": "Instagram",
      "domains": [
        "instagram.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Instagram is a social feed: Junk (founder, 2026-11-11)."
    },
    {
      "label": "TikTok",
      "domains": [
        "tiktok.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "TikTok is a social feed: Junk (founder, 2026-11-11)."
    },
    {
      "label": "X",
      "domains": [
        "x.com",
        "twitter.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "X is a social feed: Junk (founder, 2026-11-11)."
    },
    {
      "label": "Tumblr",
      "domains": [
        "tumblr.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Tumblr is a social feed: Junk (founder, 2026-11-11)."
    },
    {
      "label": "Pinterest",
      "domains": [
        "pinterest.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Pinterest is a social feed: Junk (founder, 2026-11-11)."
    },
    {
      "label": "9GAG",
      "domains": [
        "9gag.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "9GAG is a social feed: Junk (founder, 2026-11-11)."
    },
    {
      "label": "Facebook",
      "domains": [
        "facebook.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Facebook is a social feed: Junk (founder, 2026-11-11)."
    },
    {
      "label": "Discord",
      "domains": [
        "discord.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Discord is a chat app: Task-Related (founder, 2026-11-11)."
    },
    {
      "label": "Slack",
      "domains": [
        "slack.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Slack is a chat app: Task-Related (founder, 2026-11-11)."
    },
    {
      "label": "Signal",
      "domains": [
        "signal.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Signal is a chat app: Task-Related (founder, 2026-11-11)."
    },
    {
      "label": "Messenger",
      "domains": [
        "messenger.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Messenger is a chat app: Task-Related (founder, 2026-11-11)."
    },
    {
      "label": "WhatsApp",
      "domains": [
        "whatsapp.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "WhatsApp is a chat app: Task-Related (founder, 2026-11-11)."
    },
    {
      "label": "Telegram",
      "domains": [
        "telegram.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Telegram is a chat app: Task-Related (founder, 2026-11-11)."
    },
    {
      "label": "Matrix",
      "domains": [
        "matrix.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Matrix is a chat app: Task-Related (founder, 2026-11-11)."
    },
    {
      "label": "bbc.co.uk/sport",
      "domains": [
        "bbc.co.uk"
      ],
      "pathPrefixes": [
        "/sport"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "bbc.co.uk/cbeebies",
      "domains": [
        "bbc.co.uk"
      ],
      "pathPrefixes": [
        "/cbeebies"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "bbc.co.uk/cbbc",
      "domains": [
        "bbc.co.uk"
      ],
      "pathPrefixes": [
        "/cbbc"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "bbc.co.uk/iplayer",
      "domains": [
        "bbc.co.uk"
      ],
      "pathPrefixes": [
        "/iplayer"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "bbc.co.uk/sounds",
      "domains": [
        "bbc.co.uk"
      ],
      "pathPrefixes": [
        "/sounds"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "bbc.com/sport",
      "domains": [
        "bbc.com"
      ],
      "pathPrefixes": [
        "/sport"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "chess.com/lessons",
      "domains": [
        "chess.com"
      ],
      "pathPrefixes": [
        "/lessons"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "chess.com/puzzles",
      "domains": [
        "chess.com"
      ],
      "pathPrefixes": [
        "/puzzles"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "mathsisfun.com/games",
      "domains": [
        "mathsisfun.com"
      ],
      "pathPrefixes": [
        "/games"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "nytimes.com/games",
      "domains": [
        "nytimes.com"
      ],
      "pathPrefixes": [
        "/games"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "nytimes.com/crosswords",
      "domains": [
        "nytimes.com"
      ],
      "pathPrefixes": [
        "/crosswords"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "nytimes.com/athletic",
      "domains": [
        "nytimes.com"
      ],
      "pathPrefixes": [
        "/athletic"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "nytimes.com/wirecutter",
      "domains": [
        "nytimes.com"
      ],
      "pathPrefixes": [
        "/wirecutter"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "cnn.com/entertainment",
      "domains": [
        "cnn.com"
      ],
      "pathPrefixes": [
        "/entertainment"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "cnn.com/sport",
      "domains": [
        "cnn.com"
      ],
      "pathPrefixes": [
        "/sport"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "theguardian.com/sport",
      "domains": [
        "theguardian.com"
      ],
      "pathPrefixes": [
        "/sport"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "theguardian.com/football",
      "domains": [
        "theguardian.com"
      ],
      "pathPrefixes": [
        "/football"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "usatoday.com/entertainment",
      "domains": [
        "usatoday.com"
      ],
      "pathPrefixes": [
        "/entertainment"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "usatoday.com/sports",
      "domains": [
        "usatoday.com"
      ],
      "pathPrefixes": [
        "/sports"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "dailymail.co.uk/tvshowbiz",
      "domains": [
        "dailymail.co.uk"
      ],
      "pathPrefixes": [
        "/tvshowbiz"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "dailymail.co.uk/femail",
      "domains": [
        "dailymail.co.uk"
      ],
      "pathPrefixes": [
        "/femail"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "dailymail.co.uk/sport",
      "domains": [
        "dailymail.co.uk"
      ],
      "pathPrefixes": [
        "/sport"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "thesun.co.uk/tvandshowbiz",
      "domains": [
        "thesun.co.uk"
      ],
      "pathPrefixes": [
        "/tvandshowbiz"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "thesun.co.uk/sport",
      "domains": [
        "thesun.co.uk"
      ],
      "pathPrefixes": [
        "/sport"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "mirror.co.uk/3am",
      "domains": [
        "mirror.co.uk"
      ],
      "pathPrefixes": [
        "/3am"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "mirror.co.uk/sport",
      "domains": [
        "mirror.co.uk"
      ],
      "pathPrefixes": [
        "/sport"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "nypost.com/entertainment",
      "domains": [
        "nypost.com"
      ],
      "pathPrefixes": [
        "/entertainment"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "nypost.com/sports",
      "domains": [
        "nypost.com"
      ],
      "pathPrefixes": [
        "/sports"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "huffpost.com/entertainment",
      "domains": [
        "huffpost.com"
      ],
      "pathPrefixes": [
        "/entertainment"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "yahoo.com/entertainment",
      "domains": [
        "yahoo.com"
      ],
      "pathPrefixes": [
        "/entertainment"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "msn.com/en-us/entertainment",
      "domains": [
        "msn.com"
      ],
      "pathPrefixes": [
        "/en-us/entertainment"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "msn.com/en-us/sports",
      "domains": [
        "msn.com"
      ],
      "pathPrefixes": [
        "/en-us/sports"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "aol.com/entertainment",
      "domains": [
        "aol.com"
      ],
      "pathPrefixes": [
        "/entertainment"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "cbc.ca/kids",
      "domains": [
        "cbc.ca"
      ],
      "pathPrefixes": [
        "/kids"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "cbc.ca/sports",
      "domains": [
        "cbc.ca"
      ],
      "pathPrefixes": [
        "/sports"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "news.com.au/entertainment",
      "domains": [
        "news.com.au"
      ],
      "pathPrefixes": [
        "/entertainment"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "news.com.au/sport",
      "domains": [
        "news.com.au"
      ],
      "pathPrefixes": [
        "/sport"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "linkedin.com/learning",
      "domains": [
        "linkedin.com"
      ],
      "pathPrefixes": [
        "/learning"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "linkedin.com/jobs",
      "domains": [
        "linkedin.com"
      ],
      "pathPrefixes": [
        "/jobs"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "amazon.co.uk/gp/cart",
      "domains": [
        "amazon.co.uk"
      ],
      "pathPrefixes": [
        "/gp/cart"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "amazon.co.uk/gp/buy",
      "domains": [
        "amazon.co.uk"
      ],
      "pathPrefixes": [
        "/gp/buy"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "amazon.ca/gp/cart",
      "domains": [
        "amazon.ca"
      ],
      "pathPrefixes": [
        "/gp/cart"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "amazon.ca/gp/buy",
      "domains": [
        "amazon.ca"
      ],
      "pathPrefixes": [
        "/gp/buy"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "apple.com/shop/bag",
      "domains": [
        "apple.com"
      ],
      "pathPrefixes": [
        "/shop/bag"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "scribbr.com/citation/generator",
      "domains": [
        "scribbr.com"
      ],
      "pathPrefixes": [
        "/citation/generator"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known pages list (CLS-22)."
    },
    {
      "label": "twitch.tv",
      "domains": [
        "twitch.tv"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kick.com",
      "domains": [
        "kick.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "disneyplus.com",
      "domains": [
        "disneyplus.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hulu.com",
      "domains": [
        "hulu.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "max.com",
      "domains": [
        "max.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hbomax.com",
      "domains": [
        "hbomax.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "peacocktv.com",
      "domains": [
        "peacocktv.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "paramountplus.com",
      "domains": [
        "paramountplus.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pluto.tv",
      "domains": [
        "pluto.tv"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tubitv.com",
      "domains": [
        "tubitv.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "roku.com",
      "domains": [
        "roku.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "crunchyroll.com",
      "domains": [
        "crunchyroll.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hidive.com",
      "domains": [
        "hidive.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "discoveryplus.com",
      "domains": [
        "discoveryplus.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sling.com",
      "domains": [
        "sling.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fubo.tv",
      "domains": [
        "fubo.tv"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "philo.com",
      "domains": [
        "philo.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "plex.tv",
      "domains": [
        "plex.tv"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "crackle.com",
      "domains": [
        "crackle.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fandango.com",
      "domains": [
        "fandango.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fandangoathome.com",
      "domains": [
        "fandangoathome.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "britbox.com",
      "domains": [
        "britbox.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "acorn.tv",
      "domains": [
        "acorn.tv"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mubi.com",
      "domains": [
        "mubi.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kanopy.com",
      "domains": [
        "kanopy.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hoopladigital.com",
      "domains": [
        "hoopladigital.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nebula.tv",
      "domains": [
        "nebula.tv"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "curiositystream.com",
      "domains": [
        "curiositystream.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pbskids.org",
      "domains": [
        "pbskids.org"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "noggin.com",
      "domains": [
        "noggin.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nickjr.com",
      "domains": [
        "nickjr.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nick.com",
      "domains": [
        "nick.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cartoonnetwork.com",
      "domains": [
        "cartoonnetwork.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "disneynow.com",
      "domains": [
        "disneynow.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "disney.com",
      "domains": [
        "disney.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "adultswim.com",
      "domains": [
        "adultswim.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "roblox.com",
      "domains": [
        "roblox.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "minecraft.net",
      "domains": [
        "minecraft.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "epicgames.com",
      "domains": [
        "epicgames.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fortnite.com",
      "domains": [
        "fortnite.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "steampowered.com",
      "domains": [
        "steampowered.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ea.com",
      "domains": [
        "ea.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ubisoft.com",
      "domains": [
        "ubisoft.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "xbox.com",
      "domains": [
        "xbox.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "playstation.com",
      "domains": [
        "playstation.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nintendo.com",
      "domains": [
        "nintendo.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "blizzard.com",
      "domains": [
        "blizzard.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "battle.net",
      "domains": [
        "battle.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "riotgames.com",
      "domains": [
        "riotgames.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "leagueoflegends.com",
      "domains": [
        "leagueoflegends.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "playvalorant.com",
      "domains": [
        "playvalorant.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "callofduty.com",
      "domains": [
        "callofduty.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rockstargames.com",
      "domains": [
        "rockstargames.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pokemon.com",
      "domains": [
        "pokemon.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pokemoncenter.com",
      "domains": [
        "pokemoncenter.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "poki.com",
      "domains": [
        "poki.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "crazygames.com",
      "domains": [
        "crazygames.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "coolmathgames.com",
      "domains": [
        "coolmathgames.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "coolmath.com",
      "domains": [
        "coolmath.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "miniclip.com",
      "domains": [
        "miniclip.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "friv.com",
      "domains": [
        "friv.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kongregate.com",
      "domains": [
        "kongregate.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "armorgames.com",
      "domains": [
        "armorgames.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "newgrounds.com",
      "domains": [
        "newgrounds.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "itch.io",
      "domains": [
        "itch.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gamejolt.com",
      "domains": [
        "gamejolt.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "y8.com",
      "domains": [
        "y8.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "agame.com",
      "domains": [
        "agame.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "addictinggames.com",
      "domains": [
        "addictinggames.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kizi.com",
      "domains": [
        "kizi.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "silvergames.com",
      "domains": [
        "silvergames.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lagged.com",
      "domains": [
        "lagged.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gamepix.com",
      "domains": [
        "gamepix.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "now.gg",
      "domains": [
        "now.gg"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "arkadium.com",
      "domains": [
        "arkadium.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pogo.com",
      "domains": [
        "pogo.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "flipline.com",
      "domains": [
        "flipline.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ninjakiwi.com",
      "domains": [
        "ninjakiwi.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lichess.org",
      "domains": [
        "lichess.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "chesskid.com",
      "domains": [
        "chesskid.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "slither.io",
      "domains": [
        "slither.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "krunker.io",
      "domains": [
        "krunker.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "agar.io",
      "domains": [
        "agar.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "shellshock.io",
      "domains": [
        "shellshock.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "diep.io",
      "domains": [
        "diep.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zombsroyale.io",
      "domains": [
        "zombsroyale.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "moomoo.io",
      "domains": [
        "moomoo.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "paper-io.com",
      "domains": [
        "paper-io.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hole-io.com",
      "domains": [
        "hole-io.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bonk.io",
      "domains": [
        "bonk.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "1v1.lol",
      "domains": [
        "1v1.lol"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "smashkarts.io",
      "domains": [
        "smashkarts.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bloxd.io",
      "domains": [
        "bloxd.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "voxiom.io",
      "domains": [
        "voxiom.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "venge.io",
      "domains": [
        "venge.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ev.io",
      "domains": [
        "ev.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "narrow.one",
      "domains": [
        "narrow.one"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "taming.io",
      "domains": [
        "taming.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "skribbl.io",
      "domains": [
        "skribbl.io"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gartic.io",
      "domains": [
        "gartic.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "drawasaurus.org",
      "domains": [
        "drawasaurus.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "geoguessr.com",
      "domains": [
        "geoguessr.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sporcle.com",
      "domains": [
        "sporcle.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "jetpunk.com",
      "domains": [
        "jetpunk.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "funtrivia.com",
      "domains": [
        "funtrivia.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "teuteuf.fr",
      "domains": [
        "teuteuf.fr"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "globle-game.com",
      "domains": [
        "globle-game.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "timeguessr.com",
      "domains": [
        "timeguessr.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "neal.fun",
      "domains": [
        "neal.fun"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dashnet.org",
      "domains": [
        "dashnet.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "decisionproblem.com",
      "domains": [
        "decisionproblem.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "littlealchemy.com",
      "domains": [
        "littlealchemy.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "littlealchemy2.com",
      "domains": [
        "littlealchemy2.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sandspiel.club",
      "domains": [
        "sandspiel.club"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "powdertoy.co.uk",
      "domains": [
        "powdertoy.co.uk"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "play2048.co",
      "domains": [
        "play2048.co"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tetris.com",
      "domains": [
        "tetris.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tetr.io",
      "domains": [
        "tetr.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "jezevec10.com",
      "domains": [
        "jezevec10.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sudoku.com",
      "domains": [
        "sudoku.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "jigsawplanet.com",
      "domains": [
        "jigsawplanet.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "jigsawexplorer.com",
      "domains": [
        "jigsawexplorer.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "solitaired.com",
      "domains": [
        "solitaired.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "solitr.com",
      "domains": [
        "solitr.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "worldofsolitaire.com",
      "domains": [
        "worldofsolitaire.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "classicreload.com",
      "domains": [
        "classicreload.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "retrogames.cc",
      "domains": [
        "retrogames.cc"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "robtopgames.com",
      "domains": [
        "robtopgames.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "innersloth.com",
      "domains": [
        "innersloth.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fallguys.com",
      "domains": [
        "fallguys.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rocketleague.com",
      "domains": [
        "rocketleague.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "supercell.com",
      "domains": [
        "supercell.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pubg.com",
      "domains": [
        "pubg.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "garena.com",
      "domains": [
        "garena.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hoyoverse.com",
      "domains": [
        "hoyoverse.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hoyolab.com",
      "domains": [
        "hoyolab.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "animaljam.com",
      "domains": [
        "animaljam.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wildworks.com",
      "domains": [
        "wildworks.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "moviestarplanet.com",
      "domains": [
        "moviestarplanet.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "habbo.com",
      "domains": [
        "habbo.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "neopets.com",
      "domains": [
        "neopets.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "webkinz.com",
      "domains": [
        "webkinz.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "chickensmoothie.com",
      "domains": [
        "chickensmoothie.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "toontownrewritten.com",
      "domains": [
        "toontownrewritten.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "poptropica.com",
      "domains": [
        "poptropica.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wizard101.com",
      "domains": [
        "wizard101.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lunime.com",
      "domains": [
        "lunime.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pokemonshowdown.com",
      "domains": [
        "pokemonshowdown.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hypixel.net",
      "domains": [
        "hypixel.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "namemc.com",
      "domains": [
        "namemc.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mcpedl.com",
      "domains": [
        "mcpedl.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "minecraftskins.com",
      "domains": [
        "minecraftskins.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "planetminecraft.com",
      "domains": [
        "planetminecraft.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "minecraftforum.net",
      "domains": [
        "minecraftforum.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "curseforge.com",
      "domains": [
        "curseforge.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "modrinth.com",
      "domains": [
        "modrinth.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nexusmods.com",
      "domains": [
        "nexusmods.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thesimsresource.com",
      "domains": [
        "thesimsresource.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "modthesims.info",
      "domains": [
        "modthesims.info"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rolimons.com",
      "domains": [
        "rolimons.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fortnite.gg",
      "domains": [
        "fortnite.gg"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fortnitetracker.com",
      "domains": [
        "fortnitetracker.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tracker.gg",
      "domains": [
        "tracker.gg"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "op.gg",
      "domains": [
        "op.gg"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "u.gg",
      "domains": [
        "u.gg"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mobalytics.gg",
      "domains": [
        "mobalytics.gg"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "speedrun.com",
      "domains": [
        "speedrun.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "howlongtobeat.com",
      "domains": [
        "howlongtobeat.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "metacritic.com",
      "domains": [
        "metacritic.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "opencritic.com",
      "domains": [
        "opencritic.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gog.com",
      "domains": [
        "gog.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "humblebundle.com",
      "domains": [
        "humblebundle.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "g2a.com",
      "domains": [
        "g2a.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gamestop.com",
      "domains": [
        "gamestop.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ign.com",
      "domains": [
        "ign.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gamespot.com",
      "domains": [
        "gamespot.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "polygon.com",
      "domains": [
        "polygon.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kotaku.com",
      "domains": [
        "kotaku.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pcgamer.com",
      "domains": [
        "pcgamer.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "eurogamer.net",
      "domains": [
        "eurogamer.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pcgamesn.com",
      "domains": [
        "pcgamesn.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gamerant.com",
      "domains": [
        "gamerant.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thegamer.com",
      "domains": [
        "thegamer.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dexerto.com",
      "domains": [
        "dexerto.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dotesports.com",
      "domains": [
        "dotesports.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "liquipedia.net",
      "domains": [
        "liquipedia.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hltv.org",
      "domains": [
        "hltv.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lolesports.com",
      "domains": [
        "lolesports.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vlr.gg",
      "domains": [
        "vlr.gg"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "minecraft.wiki",
      "domains": [
        "minecraft.wiki"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wiki.gg",
      "domains": [
        "wiki.gg"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bulbagarden.net",
      "domains": [
        "bulbagarden.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "serebii.net",
      "domains": [
        "serebii.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pokemondb.net",
      "domains": [
        "pokemondb.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "smogon.com",
      "domains": [
        "smogon.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fextralife.com",
      "domains": [
        "fextralife.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "game8.co",
      "domains": [
        "game8.co"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gamewith.net",
      "domains": [
        "gamewith.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zeldadungeon.net",
      "domains": [
        "zeldadungeon.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zeldawiki.wiki",
      "domains": [
        "zeldawiki.wiki"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nookipedia.com",
      "domains": [
        "nookipedia.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "stardewvalleywiki.com",
      "domains": [
        "stardewvalleywiki.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "runescape.wiki",
      "domains": [
        "runescape.wiki"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "runescape.com",
      "domains": [
        "runescape.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "strategywiki.org",
      "domains": [
        "strategywiki.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tvtropes.org",
      "domains": [
        "tvtropes.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "khanacademy.org",
      "domains": [
        "khanacademy.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "duolingo.com",
      "domains": [
        "duolingo.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "brainpop.com",
      "domains": [
        "brainpop.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ixl.com",
      "domains": [
        "ixl.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mathletics.com",
      "domains": [
        "mathletics.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dreambox.com",
      "domains": [
        "dreambox.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zearn.org",
      "domains": [
        "zearn.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "freckle.com",
      "domains": [
        "freckle.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "splashlearn.com",
      "domains": [
        "splashlearn.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "education.com",
      "domains": [
        "education.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "starfall.com",
      "domains": [
        "starfall.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "abcmouse.com",
      "domains": [
        "abcmouse.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "learnwithhomer.com",
      "domains": [
        "learnwithhomer.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "adventureacademy.com",
      "domains": [
        "adventureacademy.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "abcya.com",
      "domains": [
        "abcya.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "funbrain.com",
      "domains": [
        "funbrain.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "primarygames.com",
      "domains": [
        "primarygames.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sheppardsoftware.com",
      "domains": [
        "sheppardsoftware.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "turtlediary.com",
      "domains": [
        "turtlediary.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mathplayground.com",
      "domains": [
        "mathplayground.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hoodamath.com",
      "domains": [
        "hoodamath.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mathgames.com",
      "domains": [
        "mathgames.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mathsframe.co.uk",
      "domains": [
        "mathsframe.co.uk"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "topmarks.co.uk",
      "domains": [
        "topmarks.co.uk"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "multiplication.com",
      "domains": [
        "multiplication.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "arcademics.com",
      "domains": [
        "arcademics.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "xtramath.org",
      "domains": [
        "xtramath.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "prodigygame.com",
      "domains": [
        "prodigygame.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "legendsoflearning.com",
      "domains": [
        "legendsoflearning.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "toytheater.com",
      "domains": [
        "toytheater.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "roomrecess.com",
      "domains": [
        "roomrecess.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mrnussbaum.com",
      "domains": [
        "mrnussbaum.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "switchzoo.com",
      "domains": [
        "switchzoo.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wordwall.net",
      "domains": [
        "wordwall.net"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kahoot.com",
      "domains": [
        "kahoot.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kahoot.it",
      "domains": [
        "kahoot.it"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "blooket.com",
      "domains": [
        "blooket.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gimkit.com",
      "domains": [
        "gimkit.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "quizizz.com",
      "domains": [
        "quizizz.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wayground.com",
      "domains": [
        "wayground.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "quizlet.com",
      "domains": [
        "quizlet.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mysteryscience.com",
      "domains": [
        "mysteryscience.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "generationgenius.com",
      "domains": [
        "generationgenius.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "explorelearning.com",
      "domains": [
        "explorelearning.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "colorado.edu",
      "domains": [
        "colorado.edu"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "deltamath.com",
      "domains": [
        "deltamath.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "edpuzzle.com",
      "domains": [
        "edpuzzle.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nearpod.com",
      "domains": [
        "nearpod.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "commonlit.org",
      "domains": [
        "commonlit.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "newsela.com",
      "domains": [
        "newsela.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "readworks.org",
      "domains": [
        "readworks.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "readtheory.org",
      "domains": [
        "readtheory.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "raz-kids.com",
      "domains": [
        "raz-kids.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "readinga-z.com",
      "domains": [
        "readinga-z.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "k5learning.com",
      "domains": [
        "k5learning.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "superteacherworksheets.com",
      "domains": [
        "superteacherworksheets.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "softschools.com",
      "domains": [
        "softschools.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "liveworksheets.com",
      "domains": [
        "liveworksheets.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "twinkl.com",
      "domains": [
        "twinkl.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "twinkl.co.uk",
      "domains": [
        "twinkl.co.uk"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pbslearningmedia.org",
      "domains": [
        "pbslearningmedia.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "teacherspayteachers.com",
      "domains": [
        "teacherspayteachers.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "getepic.com",
      "domains": [
        "getepic.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "storylineonline.net",
      "domains": [
        "storylineonline.net"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vooks.com",
      "domains": [
        "vooks.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tumblebooklibrary.com",
      "domains": [
        "tumblebooklibrary.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "uniteforliteracy.com",
      "domains": [
        "uniteforliteracy.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "storynory.com",
      "domains": [
        "storynory.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "storyweaver.org.in",
      "domains": [
        "storyweaver.org.in"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gonoodle.com",
      "domains": [
        "gonoodle.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sesamestreet.org",
      "domains": [
        "sesamestreet.org"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "supersimple.com",
      "domains": [
        "supersimple.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "blippi.com",
      "domains": [
        "blippi.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cocomelon.com",
      "domains": [
        "cocomelon.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bluey.tv",
      "domains": [
        "bluey.tv"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "peppapig.com",
      "domains": [
        "peppapig.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "highlightskids.com",
      "domains": [
        "highlightskids.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "highlights.com",
      "domains": [
        "highlights.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "natgeokids.com",
      "domains": [
        "natgeokids.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dkfindout.com",
      "domains": [
        "dkfindout.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ducksters.com",
      "domains": [
        "ducksters.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kiddle.co",
      "domains": [
        "kiddle.co"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kidzsearch.com",
      "domains": [
        "kidzsearch.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wonderopolis.org",
      "domains": [
        "wonderopolis.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "coolkidfacts.com",
      "domains": [
        "coolkidfacts.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sciencekids.co.nz",
      "domains": [
        "sciencekids.co.nz"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "easyscienceforkids.com",
      "domains": [
        "easyscienceforkids.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kidshealth.org",
      "domains": [
        "kidshealth.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "historyforkids.net",
      "domains": [
        "historyforkids.net"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "factmonster.com",
      "domains": [
        "factmonster.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "timeforkids.com",
      "domains": [
        "timeforkids.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "newsforkids.net",
      "domains": [
        "newsforkids.net"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dogonews.com",
      "domains": [
        "dogonews.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "theweekjunior.com",
      "domains": [
        "theweekjunior.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "newsomatic.org",
      "domains": [
        "newsomatic.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "firstnews.co.uk",
      "domains": [
        "firstnews.co.uk"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "teachingkidsnews.com",
      "domains": [
        "teachingkidsnews.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "studentnewsdaily.com",
      "domains": [
        "studentnewsdaily.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kidsnews.com.au",
      "domains": [
        "kidsnews.com.au"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "snexplores.org",
      "domains": [
        "snexplores.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "classicsforkids.com",
      "domains": [
        "classicsforkids.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "incredibox.com",
      "domains": [
        "incredibox.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "code.org",
      "domains": [
        "code.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hourofcode.com",
      "domains": [
        "hourofcode.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "codecombat.com",
      "domains": [
        "codecombat.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tynker.com",
      "domains": [
        "tynker.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "codemonkey.com",
      "domains": [
        "codemonkey.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kodable.com",
      "domains": [
        "kodable.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lightbot.com",
      "domains": [
        "lightbot.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "blockly.games",
      "domains": [
        "blockly.games"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "microbit.org",
      "domains": [
        "microbit.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "codehs.com",
      "domains": [
        "codehs.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "typing.com",
      "domains": [
        "typing.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "typingclub.com",
      "domains": [
        "typingclub.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "keybr.com",
      "domains": [
        "keybr.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nitrotype.com",
      "domains": [
        "nitrotype.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "typeracer.com",
      "domains": [
        "typeracer.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "monkeytype.com",
      "domains": [
        "monkeytype.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "10fastfingers.com",
      "domains": [
        "10fastfingers.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "purplemath.com",
      "domains": [
        "purplemath.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "physicsclassroom.com",
      "domains": [
        "physicsclassroom.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "libretexts.org",
      "domains": [
        "libretexts.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "openstax.org",
      "domains": [
        "openstax.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ck12.org",
      "domains": [
        "ck12.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "brilliant.org",
      "domains": [
        "brilliant.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "artofproblemsolving.com",
      "domains": [
        "artofproblemsolving.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "betterexplained.com",
      "domains": [
        "betterexplained.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mathigon.org",
      "domains": [
        "mathigon.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "projecteuler.net",
      "domains": [
        "projecteuler.net"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "3blue1brown.com",
      "domains": [
        "3blue1brown.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kurzgesagt.org",
      "domains": [
        "kurzgesagt.org"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thecrashcourse.com",
      "domains": [
        "thecrashcourse.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ted.com",
      "domains": [
        "ted.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sparknotes.com",
      "domains": [
        "sparknotes.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cliffsnotes.com",
      "domains": [
        "cliffsnotes.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "litcharts.com",
      "domains": [
        "litcharts.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gradesaver.com",
      "domains": [
        "gradesaver.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "shmoop.com",
      "domains": [
        "shmoop.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "chegg.com",
      "domains": [
        "chegg.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "coursehero.com",
      "domains": [
        "coursehero.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "brainly.com",
      "domains": [
        "brainly.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "studocu.com",
      "domains": [
        "studocu.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bartleby.com",
      "domains": [
        "bartleby.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "coursera.org",
      "domains": [
        "coursera.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "edx.org",
      "domains": [
        "edx.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "udemy.com",
      "domains": [
        "udemy.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "skillshare.com",
      "domains": [
        "skillshare.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "masterclass.com",
      "domains": [
        "masterclass.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "futurelearn.com",
      "domains": [
        "futurelearn.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "outschool.com",
      "domains": [
        "outschool.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "varsitytutors.com",
      "domains": [
        "varsitytutors.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "harvard.edu",
      "domains": [
        "harvard.edu"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "stanford.edu",
      "domains": [
        "stanford.edu"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "purdue.edu",
      "domains": [
        "purdue.edu"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wikipedia.org",
      "domains": [
        "wikipedia.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wikimedia.org",
      "domains": [
        "wikimedia.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wiktionary.org",
      "domains": [
        "wiktionary.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wikihow.com",
      "domains": [
        "wikihow.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "britannica.com",
      "domains": [
        "britannica.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "encyclopedia.com",
      "domains": [
        "encyclopedia.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "infoplease.com",
      "domains": [
        "infoplease.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "worldatlas.com",
      "domains": [
        "worldatlas.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dictionary.com",
      "domains": [
        "dictionary.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "merriam-webster.com",
      "domains": [
        "merriam-webster.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thesaurus.com",
      "domains": [
        "thesaurus.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vocabulary.com",
      "domains": [
        "vocabulary.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thefreedictionary.com",
      "domains": [
        "thefreedictionary.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "collinsdictionary.com",
      "domains": [
        "collinsdictionary.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cambridge.org",
      "domains": [
        "cambridge.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "oed.com",
      "domains": [
        "oed.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "etymonline.com",
      "domains": [
        "etymonline.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wordhippo.com",
      "domains": [
        "wordhippo.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "powerthesaurus.org",
      "domains": [
        "powerthesaurus.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wordreference.com",
      "domains": [
        "wordreference.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "urbandictionary.com",
      "domains": [
        "urbandictionary.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "howstuffworks.com",
      "domains": [
        "howstuffworks.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "livescience.com",
      "domains": [
        "livescience.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "space.com",
      "domains": [
        "space.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nasa.gov",
      "domains": [
        "nasa.gov"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "noaa.gov",
      "domains": [
        "noaa.gov"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "smithsonianmag.com",
      "domains": [
        "smithsonianmag.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "si.edu",
      "domains": [
        "si.edu"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "amnh.org",
      "domains": [
        "amnh.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "exploratorium.edu",
      "domains": [
        "exploratorium.edu"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "metmuseum.org",
      "domains": [
        "metmuseum.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "moma.org",
      "domains": [
        "moma.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "louvre.fr",
      "domains": [
        "louvre.fr"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nhm.ac.uk",
      "domains": [
        "nhm.ac.uk"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sciencemuseum.org.uk",
      "domains": [
        "sciencemuseum.org.uk"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "britishmuseum.org",
      "domains": [
        "britishmuseum.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tate.org.uk",
      "domains": [
        "tate.org.uk"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sciencedaily.com",
      "domains": [
        "sciencedaily.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "scientificamerican.com",
      "domains": [
        "scientificamerican.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "newscientist.com",
      "domains": [
        "newscientist.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "popsci.com",
      "domains": [
        "popsci.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nautil.us",
      "domains": [
        "nautil.us"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "quantamagazine.org",
      "domains": [
        "quantamagazine.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sciencebuddies.org",
      "domains": [
        "sciencebuddies.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mentalfloss.com",
      "domains": [
        "mentalfloss.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "history.com",
      "domains": [
        "history.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "biography.com",
      "domains": [
        "biography.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ourworldindata.org",
      "domains": [
        "ourworldindata.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "statista.com",
      "domains": [
        "statista.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "census.gov",
      "domains": [
        "census.gov"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cia.gov",
      "domains": [
        "cia.gov"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "loc.gov",
      "domains": [
        "loc.gov"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "archives.gov",
      "domains": [
        "archives.gov"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gutenberg.org",
      "domains": [
        "gutenberg.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "openlibrary.org",
      "domains": [
        "openlibrary.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ptable.com",
      "domains": [
        "ptable.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rsc.org",
      "domains": [
        "rsc.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wolfram.com",
      "domains": [
        "wolfram.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "webmd.com",
      "domains": [
        "webmd.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mayoclinic.org",
      "domains": [
        "mayoclinic.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "healthline.com",
      "domains": [
        "healthline.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cdc.gov",
      "domains": [
        "cdc.gov"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nih.gov",
      "domains": [
        "nih.gov"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "medlineplus.gov",
      "domains": [
        "medlineplus.gov"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "who.int",
      "domains": [
        "who.int"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "commonsensemedia.org",
      "domains": [
        "commonsensemedia.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "investopedia.com",
      "domains": [
        "investopedia.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nerdwallet.com",
      "domains": [
        "nerdwallet.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "grammarbook.com",
      "domains": [
        "grammarbook.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "allaboutbirds.org",
      "domains": [
        "allaboutbirds.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "audubon.org",
      "domains": [
        "audubon.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "akc.org",
      "domains": [
        "akc.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "petmd.com",
      "domains": [
        "petmd.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "almanac.com",
      "domains": [
        "almanac.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "skyandtelescope.org",
      "domains": [
        "skyandtelescope.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nps.gov",
      "domains": [
        "nps.gov"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "washingtonpost.com",
      "domains": [
        "washingtonpost.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wsj.com",
      "domains": [
        "wsj.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "foxnews.com",
      "domains": [
        "foxnews.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nbcnews.com",
      "domains": [
        "nbcnews.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cbsnews.com",
      "domains": [
        "cbsnews.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "npr.org",
      "domains": [
        "npr.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "apnews.com",
      "domains": [
        "apnews.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "reuters.com",
      "domains": [
        "reuters.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "latimes.com",
      "domains": [
        "latimes.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "chicagotribune.com",
      "domains": [
        "chicagotribune.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bostonglobe.com",
      "domains": [
        "bostonglobe.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "politico.com",
      "domains": [
        "politico.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "axios.com",
      "domains": [
        "axios.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thehill.com",
      "domains": [
        "thehill.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bloomberg.com",
      "domains": [
        "bloomberg.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cnbc.com",
      "domains": [
        "cnbc.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "marketwatch.com",
      "domains": [
        "marketwatch.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "forbes.com",
      "domains": [
        "forbes.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "businessinsider.com",
      "domains": [
        "businessinsider.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "time.com",
      "domains": [
        "time.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "newsweek.com",
      "domains": [
        "newsweek.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "theatlantic.com",
      "domains": [
        "theatlantic.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "newyorker.com",
      "domains": [
        "newyorker.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "economist.com",
      "domains": [
        "economist.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vox.com",
      "domains": [
        "vox.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "theweek.com",
      "domains": [
        "theweek.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "csmonitor.com",
      "domains": [
        "csmonitor.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "propublica.org",
      "domains": [
        "propublica.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "semafor.com",
      "domains": [
        "semafor.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "join1440.com",
      "domains": [
        "join1440.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "morningbrew.com",
      "domains": [
        "morningbrew.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ground.news",
      "domains": [
        "ground.news"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "allsides.com",
      "domains": [
        "allsides.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "drudgereport.com",
      "domains": [
        "drudgereport.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "snopes.com",
      "domains": [
        "snopes.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "politifact.com",
      "domains": [
        "politifact.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "factcheck.org",
      "domains": [
        "factcheck.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "independent.co.uk",
      "domains": [
        "independent.co.uk"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "telegraph.co.uk",
      "domains": [
        "telegraph.co.uk"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ctvnews.ca",
      "domains": [
        "ctvnews.ca"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "globalnews.ca",
      "domains": [
        "globalnews.ca"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "smh.com.au",
      "domains": [
        "smh.com.au"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "aljazeera.com",
      "domains": [
        "aljazeera.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dw.com",
      "domains": [
        "dw.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "france24.com",
      "domains": [
        "france24.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "euronews.com",
      "domains": [
        "euronews.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ndtv.com",
      "domains": [
        "ndtv.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hindustantimes.com",
      "domains": [
        "hindustantimes.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "scmp.com",
      "domains": [
        "scmp.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "japantimes.co.jp",
      "domains": [
        "japantimes.co.jp"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "techcrunch.com",
      "domains": [
        "techcrunch.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "theverge.com",
      "domains": [
        "theverge.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wired.com",
      "domains": [
        "wired.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "arstechnica.com",
      "domains": [
        "arstechnica.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "engadget.com",
      "domains": [
        "engadget.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cnet.com",
      "domains": [
        "cnet.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zdnet.com",
      "domains": [
        "zdnet.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gizmodo.com",
      "domains": [
        "gizmodo.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mashable.com",
      "domains": [
        "mashable.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "9to5mac.com",
      "domains": [
        "9to5mac.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "macrumors.com",
      "domains": [
        "macrumors.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tomsguide.com",
      "domains": [
        "tomsguide.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tomshardware.com",
      "domains": [
        "tomshardware.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "slashdot.org",
      "domains": [
        "slashdot.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ycombinator.com",
      "domains": [
        "ycombinator.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nationalgeographic.com",
      "domains": [
        "nationalgeographic.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "espn.com",
      "domains": [
        "espn.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nba.com",
      "domains": [
        "nba.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nfl.com",
      "domains": [
        "nfl.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mlb.com",
      "domains": [
        "mlb.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nhl.com",
      "domains": [
        "nhl.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mlssoccer.com",
      "domains": [
        "mlssoccer.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wnba.com",
      "domains": [
        "wnba.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ncaa.com",
      "domains": [
        "ncaa.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fifa.com",
      "domains": [
        "fifa.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "uefa.com",
      "domains": [
        "uefa.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "premierleague.com",
      "domains": [
        "premierleague.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bleacherreport.com",
      "domains": [
        "bleacherreport.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cbssports.com",
      "domains": [
        "cbssports.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "foxsports.com",
      "domains": [
        "foxsports.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nbcsports.com",
      "domains": [
        "nbcsports.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "si.com",
      "domains": [
        "si.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "skysports.com",
      "domains": [
        "skysports.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "goal.com",
      "domains": [
        "goal.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "transfermarkt.com",
      "domains": [
        "transfermarkt.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "onefootball.com",
      "domains": [
        "onefootball.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sofascore.com",
      "domains": [
        "sofascore.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "flashscore.com",
      "domains": [
        "flashscore.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "livescore.com",
      "domains": [
        "livescore.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fotmob.com",
      "domains": [
        "fotmob.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "365scores.com",
      "domains": [
        "365scores.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "olympics.com",
      "domains": [
        "olympics.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ufc.com",
      "domains": [
        "ufc.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wwe.com",
      "domains": [
        "wwe.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "formula1.com",
      "domains": [
        "formula1.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nascar.com",
      "domains": [
        "nascar.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pgatour.com",
      "domains": [
        "pgatour.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "atptour.com",
      "domains": [
        "atptour.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wtatennis.com",
      "domains": [
        "wtatennis.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "espncricinfo.com",
      "domains": [
        "espncricinfo.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cricbuzz.com",
      "domains": [
        "cricbuzz.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ussoccer.com",
      "domains": [
        "ussoccer.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "littleleague.org",
      "domains": [
        "littleleague.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "maxpreps.com",
      "domains": [
        "maxpreps.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "basketball-reference.com",
      "domains": [
        "basketball-reference.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "baseball-reference.com",
      "domains": [
        "baseball-reference.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pro-football-reference.com",
      "domains": [
        "pro-football-reference.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sports-reference.com",
      "domains": [
        "sports-reference.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "247sports.com",
      "domains": [
        "247sports.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "on3.com",
      "domains": [
        "on3.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rivals.com",
      "domains": [
        "rivals.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "swimswam.com",
      "domains": [
        "swimswam.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sleeper.com",
      "domains": [
        "sleeper.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "draftkings.com",
      "domains": [
        "draftkings.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fanduel.com",
      "domains": [
        "fanduel.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bet365.com",
      "domains": [
        "bet365.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "stake.com",
      "domains": [
        "stake.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "threads.net",
      "domains": [
        "threads.net"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "threads.com",
      "domains": [
        "threads.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bsky.app",
      "domains": [
        "bsky.app"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mastodon.social",
      "domains": [
        "mastodon.social"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "snapchat.com",
      "domains": [
        "snapchat.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "imgur.com",
      "domains": [
        "imgur.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ifunny.co",
      "domains": [
        "ifunny.co"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "memedroid.com",
      "domains": [
        "memedroid.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "me.me",
      "domains": [
        "me.me"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "imgflip.com",
      "domains": [
        "imgflip.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "knowyourmeme.com",
      "domains": [
        "knowyourmeme.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cheezburger.com",
      "domains": [
        "cheezburger.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lemon8-app.com",
      "domains": [
        "lemon8-app.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bereal.com",
      "domains": [
        "bereal.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vsco.co",
      "domains": [
        "vsco.co"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "weheartit.com",
      "domains": [
        "weheartit.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "likee.video",
      "domains": [
        "likee.video"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "4chan.org",
      "domains": [
        "4chan.org"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tellonym.me",
      "domains": [
        "tellonym.me"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ngl.link",
      "domains": [
        "ngl.link"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "yubo.live",
      "domains": [
        "yubo.live"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "aminoapps.com",
      "domains": [
        "aminoapps.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nextdoor.com",
      "domains": [
        "nextdoor.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "digg.com",
      "domains": [
        "digg.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "truthsocial.com",
      "domains": [
        "truthsocial.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gab.com",
      "domains": [
        "gab.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "minds.com",
      "domains": [
        "minds.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vk.com",
      "domains": [
        "vk.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "weibo.com",
      "domains": [
        "weibo.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "douyin.com",
      "domains": [
        "douyin.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "xiaohongshu.com",
      "domains": [
        "xiaohongshu.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kuaishou.com",
      "domains": [
        "kuaishou.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "weverse.io",
      "domains": [
        "weverse.io"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "stackoverflow.com",
      "domains": [
        "stackoverflow.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "stackexchange.com",
      "domains": [
        "stackexchange.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "resetera.com",
      "domains": [
        "resetera.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gamefaqs.com",
      "domains": [
        "gamefaqs.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "t.me",
      "domains": [
        "t.me"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "element.io",
      "domains": [
        "element.io"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "skype.com",
      "domains": [
        "skype.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kik.com",
      "domains": [
        "kik.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "groupme.com",
      "domains": [
        "groupme.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "viber.com",
      "domains": [
        "viber.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "line.me",
      "domains": [
        "line.me"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wechat.com",
      "domains": [
        "wechat.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "guilded.gg",
      "domains": [
        "guilded.gg"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rocket.chat",
      "domains": [
        "rocket.chat"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wire.com",
      "domains": [
        "wire.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "threema.ch",
      "domains": [
        "threema.ch"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "getsession.org",
      "domains": [
        "getsession.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mattermost.com",
      "domains": [
        "mattermost.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zulip.com",
      "domains": [
        "zulip.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zoom.us",
      "domains": [
        "zoom.us"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gather.town",
      "domains": [
        "gather.town"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ome.tv",
      "domains": [
        "ome.tv"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "chatroulette.com",
      "domains": [
        "chatroulette.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "emeraldchat.com",
      "domains": [
        "emeraldchat.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ebay.com",
      "domains": [
        "ebay.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "walmart.com",
      "domains": [
        "walmart.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "target.com",
      "domains": [
        "target.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bestbuy.com",
      "domains": [
        "bestbuy.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "etsy.com",
      "domains": [
        "etsy.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "aliexpress.com",
      "domains": [
        "aliexpress.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "temu.com",
      "domains": [
        "temu.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "shein.com",
      "domains": [
        "shein.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wish.com",
      "domains": [
        "wish.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "costco.com",
      "domains": [
        "costco.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "homedepot.com",
      "domains": [
        "homedepot.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lowes.com",
      "domains": [
        "lowes.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ikea.com",
      "domains": [
        "ikea.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wayfair.com",
      "domains": [
        "wayfair.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "macys.com",
      "domains": [
        "macys.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kohls.com",
      "domains": [
        "kohls.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nordstrom.com",
      "domains": [
        "nordstrom.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gap.com",
      "domains": [
        "gap.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "oldnavy.com",
      "domains": [
        "oldnavy.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hm.com",
      "domains": [
        "hm.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zara.com",
      "domains": [
        "zara.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "uniqlo.com",
      "domains": [
        "uniqlo.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nike.com",
      "domains": [
        "nike.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "adidas.com",
      "domains": [
        "adidas.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "underarmour.com",
      "domains": [
        "underarmour.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "footlocker.com",
      "domains": [
        "footlocker.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "stockx.com",
      "domains": [
        "stockx.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "goat.com",
      "domains": [
        "goat.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "depop.com",
      "domains": [
        "depop.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "poshmark.com",
      "domains": [
        "poshmark.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mercari.com",
      "domains": [
        "mercari.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vinted.com",
      "domains": [
        "vinted.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "craigslist.org",
      "domains": [
        "craigslist.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ulta.com",
      "domains": [
        "ulta.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sephora.com",
      "domains": [
        "sephora.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bathandbodyworks.com",
      "domains": [
        "bathandbodyworks.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hottopic.com",
      "domains": [
        "hottopic.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "boxlunch.com",
      "domains": [
        "boxlunch.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "crocs.com",
      "domains": [
        "crocs.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vans.com",
      "domains": [
        "vans.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "converse.com",
      "domains": [
        "converse.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lululemon.com",
      "domains": [
        "lululemon.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pacsun.com",
      "domains": [
        "pacsun.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "urbanoutfitters.com",
      "domains": [
        "urbanoutfitters.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "abercrombie.com",
      "domains": [
        "abercrombie.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hollisterco.com",
      "domains": [
        "hollisterco.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ae.com",
      "domains": [
        "ae.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "primark.com",
      "domains": [
        "primark.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "argos.co.uk",
      "domains": [
        "argos.co.uk"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "currys.co.uk",
      "domains": [
        "currys.co.uk"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tesco.com",
      "domains": [
        "tesco.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "johnlewis.com",
      "domains": [
        "johnlewis.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "smythstoys.com",
      "domains": [
        "smythstoys.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thetoyshop.com",
      "domains": [
        "thetoyshop.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lego.com",
      "domains": [
        "lego.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mattel.com",
      "domains": [
        "mattel.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hasbro.com",
      "domains": [
        "hasbro.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "americangirl.com",
      "domains": [
        "americangirl.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "barbie.com",
      "domains": [
        "barbie.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hotwheels.com",
      "domains": [
        "hotwheels.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "buildabear.com",
      "domains": [
        "buildabear.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "funko.com",
      "domains": [
        "funko.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "samsung.com",
      "domains": [
        "samsung.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "newegg.com",
      "domains": [
        "newegg.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "microcenter.com",
      "domains": [
        "microcenter.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bhphotovideo.com",
      "domains": [
        "bhphotovideo.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "michaels.com",
      "domains": [
        "michaels.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "joann.com",
      "domains": [
        "joann.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hobbylobby.com",
      "domains": [
        "hobbylobby.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "barnesandnoble.com",
      "domains": [
        "barnesandnoble.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bookshop.org",
      "domains": [
        "bookshop.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thriftbooks.com",
      "domains": [
        "thriftbooks.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "abebooks.com",
      "domains": [
        "abebooks.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "chewy.com",
      "domains": [
        "chewy.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "petsmart.com",
      "domains": [
        "petsmart.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "petco.com",
      "domains": [
        "petco.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dickssportinggoods.com",
      "domains": [
        "dickssportinggoods.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rei.com",
      "domains": [
        "rei.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kroger.com",
      "domains": [
        "kroger.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "groupon.com",
      "domains": [
        "groupon.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rakuten.com",
      "domains": [
        "rakuten.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "slickdeals.net",
      "domains": [
        "slickdeals.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "retailmenot.com",
      "domains": [
        "retailmenot.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "joinhoney.com",
      "domains": [
        "joinhoney.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "camelcamelcamel.com",
      "domains": [
        "camelcamelcamel.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "instacart.com",
      "domains": [
        "instacart.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "doordash.com",
      "domains": [
        "doordash.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ubereats.com",
      "domains": [
        "ubereats.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "grubhub.com",
      "domains": [
        "grubhub.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "uber.com",
      "domains": [
        "uber.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lyft.com",
      "domains": [
        "lyft.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ticketmaster.com",
      "domains": [
        "ticketmaster.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "stubhub.com",
      "domains": [
        "stubhub.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "seatgeek.com",
      "domains": [
        "seatgeek.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "eventbrite.com",
      "domains": [
        "eventbrite.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "booking.com",
      "domains": [
        "booking.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "airbnb.com",
      "domains": [
        "airbnb.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "expedia.com",
      "domains": [
        "expedia.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kayak.com",
      "domains": [
        "kayak.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "recreation.gov",
      "domains": [
        "recreation.gov"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tripadvisor.com",
      "domains": [
        "tripadvisor.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "spotify.com",
      "domains": [
        "spotify.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "soundcloud.com",
      "domains": [
        "soundcloud.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bandcamp.com",
      "domains": [
        "bandcamp.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pandora.com",
      "domains": [
        "pandora.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "deezer.com",
      "domains": [
        "deezer.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tidal.com",
      "domains": [
        "tidal.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "iheart.com",
      "domains": [
        "iheart.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "audiomack.com",
      "domains": [
        "audiomack.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "siriusxm.com",
      "domains": [
        "siriusxm.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tunein.com",
      "domains": [
        "tunein.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "radio.garden",
      "domains": [
        "radio.garden"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "genius.com",
      "domains": [
        "genius.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "azlyrics.com",
      "domains": [
        "azlyrics.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lyrics.com",
      "domains": [
        "lyrics.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "musixmatch.com",
      "domains": [
        "musixmatch.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "songfacts.com",
      "domains": [
        "songfacts.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "billboard.com",
      "domains": [
        "billboard.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rollingstone.com",
      "domains": [
        "rollingstone.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pitchfork.com",
      "domains": [
        "pitchfork.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "last.fm",
      "domains": [
        "last.fm"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "discogs.com",
      "domains": [
        "discogs.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "setlist.fm",
      "domains": [
        "setlist.fm"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "shazam.com",
      "domains": [
        "shazam.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "chordify.net",
      "domains": [
        "chordify.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ultimate-guitar.com",
      "domains": [
        "ultimate-guitar.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22); learning a skill (HAT-1112)."
    },
    {
      "label": "songsterr.com",
      "domains": [
        "songsterr.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22); learning a skill (HAT-1112)."
    },
    {
      "label": "musescore.com",
      "domains": [
        "musescore.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "musictheory.net",
      "domains": [
        "musictheory.net"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "teoria.com",
      "domains": [
        "teoria.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "justinguitar.com",
      "domains": [
        "justinguitar.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "yousician.com",
      "domains": [
        "yousician.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hooktheory.com",
      "domains": [
        "hooktheory.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fender.com",
      "domains": [
        "fender.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "flat.io",
      "domains": [
        "flat.io"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "noteflight.com",
      "domains": [
        "noteflight.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bandlab.com",
      "domains": [
        "bandlab.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "soundtrap.com",
      "domains": [
        "soundtrap.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "soompi.com",
      "domains": [
        "soompi.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "allkpop.com",
      "domains": [
        "allkpop.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "koreaboo.com",
      "domains": [
        "koreaboo.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pocketcasts.com",
      "domains": [
        "pocketcasts.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "podbean.com",
      "domains": [
        "podbean.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tinkercast.com",
      "domains": [
        "tinkercast.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "brainson.org",
      "domains": [
        "brainson.org"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "yotoplay.com",
      "domains": [
        "yotoplay.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tonies.com",
      "domains": [
        "tonies.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "myanimelist.net",
      "domains": [
        "myanimelist.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "anilist.co",
      "domains": [
        "anilist.co"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kitsu.app",
      "domains": [
        "kitsu.app"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "anime-planet.com",
      "domains": [
        "anime-planet.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "animenewsnetwork.com",
      "domains": [
        "animenewsnetwork.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mangadex.org",
      "domains": [
        "mangadex.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mangaupdates.com",
      "domains": [
        "mangaupdates.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "webtoons.com",
      "domains": [
        "webtoons.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tapas.io",
      "domains": [
        "tapas.io"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "viz.com",
      "domains": [
        "viz.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "shueisha.co.jp",
      "domains": [
        "shueisha.co.jp"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wattpad.com",
      "domains": [
        "wattpad.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "archiveofourown.org",
      "domains": [
        "archiveofourown.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fanfiction.net",
      "domains": [
        "fanfiction.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "quotev.com",
      "domains": [
        "quotev.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "uquiz.com",
      "domains": [
        "uquiz.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "deviantart.com",
      "domains": [
        "deviantart.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "artstation.com",
      "domains": [
        "artstation.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "imdb.com",
      "domains": [
        "imdb.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rottentomatoes.com",
      "domains": [
        "rottentomatoes.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "letterboxd.com",
      "domains": [
        "letterboxd.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "justwatch.com",
      "domains": [
        "justwatch.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "reelgood.com",
      "domains": [
        "reelgood.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tvguide.com",
      "domains": [
        "tvguide.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tvmaze.com",
      "domains": [
        "tvmaze.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "boxofficemojo.com",
      "domains": [
        "boxofficemojo.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "amctheatres.com",
      "domains": [
        "amctheatres.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "regmovies.com",
      "domains": [
        "regmovies.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cinemark.com",
      "domains": [
        "cinemark.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "odeon.co.uk",
      "domains": [
        "odeon.co.uk"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cineworld.co.uk",
      "domains": [
        "cineworld.co.uk"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "collider.com",
      "domains": [
        "collider.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "deadline.com",
      "domains": [
        "deadline.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "variety.com",
      "domains": [
        "variety.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hollywoodreporter.com",
      "domains": [
        "hollywoodreporter.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "comicbook.com",
      "domains": [
        "comicbook.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "denofgeek.com",
      "domains": [
        "denofgeek.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "avclub.com",
      "domains": [
        "avclub.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vulture.com",
      "domains": [
        "vulture.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "screenrant.com",
      "domains": [
        "screenrant.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cbr.com",
      "domains": [
        "cbr.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "looper.com",
      "domains": [
        "looper.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thethings.com",
      "domains": [
        "thethings.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nickiswift.com",
      "domains": [
        "nickiswift.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "grunge.com",
      "domains": [
        "grunge.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "watchmojo.com",
      "domains": [
        "watchmojo.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ranker.com",
      "domains": [
        "ranker.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "starwars.com",
      "domains": [
        "starwars.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "marvel.com",
      "domains": [
        "marvel.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dc.com",
      "domains": [
        "dc.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wizardingworld.com",
      "domains": [
        "wizardingworld.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sanrio.com",
      "domains": [
        "sanrio.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dreamworks.com",
      "domains": [
        "dreamworks.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pixar.com",
      "domains": [
        "pixar.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "illumination.com",
      "domains": [
        "illumination.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "warnerbros.com",
      "domains": [
        "warnerbros.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sonypictures.com",
      "domains": [
        "sonypictures.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "paramount.com",
      "domains": [
        "paramount.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "a24films.com",
      "domains": [
        "a24films.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hbo.com",
      "domains": [
        "hbo.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nbc.com",
      "domains": [
        "nbc.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cbs.com",
      "domains": [
        "cbs.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "abc.com",
      "domains": [
        "abc.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fox.com",
      "domains": [
        "fox.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thecw.com",
      "domains": [
        "thecw.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "amc.com",
      "domains": [
        "amc.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fxnetworks.com",
      "domains": [
        "fxnetworks.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "itv.com",
      "domains": [
        "itv.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "channel4.com",
      "domains": [
        "channel4.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "treehousetv.com",
      "domains": [
        "treehousetv.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ytv.com",
      "domains": [
        "ytv.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "discovery.com",
      "domains": [
        "discovery.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "animalplanet.com",
      "domains": [
        "animalplanet.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "foodnetwork.com recipes",
      "domains": [
        "foodnetwork.com"
      ],
      "pathPrefixes": [
        "/recipes",
        "/how-to"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Recipes are Educational (category guide)."
    },
    {
      "label": "foodnetwork.com",
      "domains": [
        "foodnetwork.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bravotv.com",
      "domains": [
        "bravotv.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mtv.com",
      "domains": [
        "mtv.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tlc.com",
      "domains": [
        "tlc.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "realitytea.com",
      "domains": [
        "realitytea.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tmz.com",
      "domains": [
        "tmz.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "people.com",
      "domains": [
        "people.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "eonline.com",
      "domains": [
        "eonline.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "usmagazine.com",
      "domains": [
        "usmagazine.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ew.com",
      "domains": [
        "ew.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "perezhilton.com",
      "domains": [
        "perezhilton.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "justjared.com",
      "domains": [
        "justjared.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hollywoodlife.com",
      "domains": [
        "hollywoodlife.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pagesix.com",
      "domains": [
        "pagesix.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "etonline.com",
      "domains": [
        "etonline.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "extratv.com",
      "domains": [
        "extratv.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "accessonline.com",
      "domains": [
        "accessonline.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "popsugar.com",
      "domains": [
        "popsugar.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bustle.com",
      "domains": [
        "bustle.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "elitedaily.com",
      "domains": [
        "elitedaily.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cosmopolitan.com",
      "domains": [
        "cosmopolitan.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "seventeen.com",
      "domains": [
        "seventeen.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "teenvogue.com",
      "domains": [
        "teenvogue.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vogue.com",
      "domains": [
        "vogue.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "elle.com",
      "domains": [
        "elle.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "glamour.com",
      "domains": [
        "glamour.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "refinery29.com",
      "domains": [
        "refinery29.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thecut.com",
      "domains": [
        "thecut.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zimbio.com",
      "domains": [
        "zimbio.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "famousbirthdays.com",
      "domains": [
        "famousbirthdays.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "celebritynetworth.com",
      "domains": [
        "celebritynetworth.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "whosdatedwho.com",
      "domains": [
        "whosdatedwho.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "buzzfeed.com",
      "domains": [
        "buzzfeed.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "boredpanda.com",
      "domains": [
        "boredpanda.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "brightside.me",
      "domains": [
        "brightside.me"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "littlethings.com",
      "domains": [
        "littlethings.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dailydot.com",
      "domains": [
        "dailydot.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "distractify.com",
      "domains": [
        "distractify.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "upworthy.com",
      "domains": [
        "upworthy.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ladbible.com",
      "domains": [
        "ladbible.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "unilad.com",
      "domains": [
        "unilad.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "diply.com",
      "domains": [
        "diply.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thechive.com",
      "domains": [
        "thechive.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cracked.com",
      "domains": [
        "cracked.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "clickhole.com",
      "domains": [
        "clickhole.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "theuselessweb.com",
      "domains": [
        "theuselessweb.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pointerpointer.com",
      "domains": [
        "pointerpointer.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "theonion.com",
      "domains": [
        "theonion.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "babylonbee.com",
      "domains": [
        "babylonbee.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ryansworld.com",
      "domains": [
        "ryansworld.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "instructables.com",
      "domains": [
        "instructables.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "allrecipes.com",
      "domains": [
        "allrecipes.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "seriouseats.com",
      "domains": [
        "seriouseats.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bonappetit.com",
      "domains": [
        "bonappetit.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "epicurious.com",
      "domains": [
        "epicurious.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tasty.co",
      "domains": [
        "tasty.co"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kingarthurbaking.com",
      "domains": [
        "kingarthurbaking.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "budgetbytes.com",
      "domains": [
        "budgetbytes.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "delish.com",
      "domains": [
        "delish.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "simplyrecipes.com",
      "domains": [
        "simplyrecipes.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sallysbakingaddiction.com",
      "domains": [
        "sallysbakingaddiction.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ravelry.com",
      "domains": [
        "ravelry.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22); learning a skill (HAT-1112)."
    },
    {
      "label": "allfreecrochet.com",
      "domains": [
        "allfreecrochet.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "firstpalette.com",
      "domains": [
        "firstpalette.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "artforkidshub.com",
      "domains": [
        "artforkidshub.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "drawabox.com",
      "domains": [
        "drawabox.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "proko.com",
      "domains": [
        "proko.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "origami-instructions.com",
      "domains": [
        "origami-instructions.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "origami-resource-center.com",
      "domains": [
        "origami-resource-center.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rebrickable.com",
      "domains": [
        "rebrickable.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "brickset.com",
      "domains": [
        "brickset.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bricklink.com",
      "domains": [
        "bricklink.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thingiverse.com",
      "domains": [
        "thingiverse.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "printables.com",
      "domains": [
        "printables.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sketchfab.com",
      "domains": [
        "sketchfab.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "makezine.com",
      "domains": [
        "makezine.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hackaday.com",
      "domains": [
        "hackaday.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "adafruit.com",
      "domains": [
        "adafruit.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sparkfun.com",
      "domains": [
        "sparkfun.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ifixit.com",
      "domains": [
        "ifixit.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "thisoldhouse.com",
      "domains": [
        "thisoldhouse.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "familyhandyman.com",
      "domains": [
        "familyhandyman.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bobvila.com",
      "domains": [
        "bobvila.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "arduino.cc",
      "domains": [
        "arduino.cc"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "raspberrypi.com",
      "domains": [
        "raspberrypi.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "inaturalist.org",
      "domains": [
        "inaturalist.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ebird.org",
      "domains": [
        "ebird.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "geocaching.com",
      "domains": [
        "geocaching.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "alltrails.com",
      "domains": [
        "alltrails.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "caranddriver.com",
      "domains": [
        "caranddriver.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "motortrend.com",
      "domains": [
        "motortrend.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "topgear.com",
      "domains": [
        "topgear.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "autotrader.com",
      "domains": [
        "autotrader.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "carvana.com",
      "domains": [
        "carvana.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kbb.com",
      "domains": [
        "kbb.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "edmunds.com",
      "domains": [
        "edmunds.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dpreview.com",
      "domains": [
        "dpreview.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "petapixel.com",
      "domains": [
        "petapixel.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rubiks.com",
      "domains": [
        "rubiks.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "speedsolving.com",
      "domains": [
        "speedsolving.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wizards.com",
      "domains": [
        "wizards.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "scryfall.com",
      "domains": [
        "scryfall.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tcgplayer.com",
      "domains": [
        "tcgplayer.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "limitlesstcg.com",
      "domains": [
        "limitlesstcg.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dndbeyond.com",
      "domains": [
        "dndbeyond.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "roll20.net",
      "domains": [
        "roll20.net"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "boardgamegeek.com",
      "domains": [
        "boardgamegeek.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "boardgamearena.com",
      "domains": [
        "boardgamearena.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pokemongolive.com",
      "domains": [
        "pokemongolive.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "nianticlabs.com",
      "domains": [
        "nianticlabs.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pixilart.com",
      "domains": [
        "pixilart.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "openprocessing.org",
      "domains": [
        "openprocessing.org"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "shadertoy.com",
      "domains": [
        "shadertoy.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lexaloffle.com",
      "domains": [
        "lexaloffle.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "runnersworld.com",
      "domains": [
        "runnersworld.com"
      ],
      "eduValue": "eduval_fun",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bing.com",
      "domains": [
        "bing.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "duckduckgo.com",
      "domains": [
        "duckduckgo.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ecosia.org",
      "domains": [
        "ecosia.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "startpage.com",
      "domains": [
        "startpage.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "brave.com",
      "domains": [
        "brave.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "baidu.com",
      "domains": [
        "baidu.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "yandex.com",
      "domains": [
        "yandex.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "grammarly.com",
      "domains": [
        "grammarly.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "quillbot.com",
      "domains": [
        "quillbot.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hemingwayapp.com",
      "domains": [
        "hemingwayapp.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wordcounter.net",
      "domains": [
        "wordcounter.net"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "easybib.com",
      "domains": [
        "easybib.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "citationmachine.net",
      "domains": [
        "citationmachine.net"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bibme.org",
      "domains": [
        "bibme.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zotero.org",
      "domains": [
        "zotero.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rhymezone.com",
      "domains": [
        "rhymezone.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lipsum.com",
      "domains": [
        "lipsum.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "canva.com",
      "domains": [
        "canva.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "figma.com",
      "domains": [
        "figma.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "adobe.com",
      "domains": [
        "adobe.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "photopea.com",
      "domains": [
        "photopea.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pixlr.com",
      "domains": [
        "pixlr.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "fotor.com",
      "domains": [
        "fotor.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "befunky.com",
      "domains": [
        "befunky.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "picsart.com",
      "domains": [
        "picsart.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "photoroom.com",
      "domains": [
        "photoroom.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "remove.bg",
      "domains": [
        "remove.bg"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kapwing.com",
      "domains": [
        "kapwing.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "capcut.com",
      "domains": [
        "capcut.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ilovepdf.com",
      "domains": [
        "ilovepdf.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "smallpdf.com",
      "domains": [
        "smallpdf.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "convertio.co",
      "domains": [
        "convertio.co"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cloudconvert.com",
      "domains": [
        "cloudconvert.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zamzar.com",
      "domains": [
        "zamzar.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wetransfer.com",
      "domains": [
        "wetransfer.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "deepl.com",
      "domains": [
        "deepl.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "reverso.net",
      "domains": [
        "reverso.net"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "speedtest.net",
      "domains": [
        "speedtest.net"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "whatismyipaddress.com",
      "domains": [
        "whatismyipaddress.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "downdetector.com",
      "domains": [
        "downdetector.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "virustotal.com",
      "domains": [
        "virustotal.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "haveibeenpwned.com",
      "domains": [
        "haveibeenpwned.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "timeanddate.com",
      "domains": [
        "timeanddate.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "calculator.net",
      "domains": [
        "calculator.net"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "omnicalculator.com",
      "domains": [
        "omnicalculator.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rapidtables.com",
      "domains": [
        "rapidtables.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "unitconverters.net",
      "domains": [
        "unitconverters.net"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "convertunits.com",
      "domains": [
        "convertunits.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "random.org",
      "domains": [
        "random.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wheelofnames.com",
      "domains": [
        "wheelofnames.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "online-stopwatch.com",
      "domains": [
        "online-stopwatch.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vclock.com",
      "domains": [
        "vclock.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "desmos.com",
      "domains": [
        "desmos.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "geogebra.org",
      "domains": [
        "geogebra.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wolframalpha.com",
      "domains": [
        "wolframalpha.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mathway.com",
      "domains": [
        "mathway.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "symbolab.com",
      "domains": [
        "symbolab.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "photomath.com",
      "domains": [
        "photomath.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gauthmath.com",
      "domains": [
        "gauthmath.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "weather.com",
      "domains": [
        "weather.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "accuweather.com",
      "domains": [
        "accuweather.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wunderground.com",
      "domains": [
        "wunderground.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "weather.gov",
      "domains": [
        "weather.gov"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "windy.com",
      "domains": [
        "windy.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "openstreetmap.org",
      "domains": [
        "openstreetmap.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "waze.com",
      "domains": [
        "waze.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mapquest.com",
      "domains": [
        "mapquest.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "heavens-above.com",
      "domains": [
        "heavens-above.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "stellarium-web.org",
      "domains": [
        "stellarium-web.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bit.ly",
      "domains": [
        "bit.ly"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tinyurl.com",
      "domains": [
        "tinyurl.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "qr-code-generator.com",
      "domains": [
        "qr-code-generator.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "surveymonkey.com",
      "domains": [
        "surveymonkey.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "typeform.com",
      "domains": [
        "typeform.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "jotform.com",
      "domains": [
        "jotform.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "doodle.com",
      "domains": [
        "doodle.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "when2meet.com",
      "domains": [
        "when2meet.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "padlet.com",
      "domains": [
        "padlet.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "miro.com",
      "domains": [
        "miro.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lucidchart.com",
      "domains": [
        "lucidchart.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "diagrams.net",
      "domains": [
        "diagrams.net"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "excalidraw.com",
      "domains": [
        "excalidraw.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tldraw.com",
      "domains": [
        "tldraw.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mentimeter.com",
      "domains": [
        "mentimeter.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "peardeck.com",
      "domains": [
        "peardeck.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "flip.com",
      "domains": [
        "flip.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "goformative.com",
      "domains": [
        "goformative.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "turnitin.com",
      "domains": [
        "turnitin.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "overleaf.com",
      "domains": [
        "overleaf.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "loom.com",
      "domains": [
        "loom.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "screencastify.com",
      "domains": [
        "screencastify.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "screenpal.com",
      "domains": [
        "screenpal.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "otter.ai",
      "domains": [
        "otter.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "obsproject.com",
      "domains": [
        "obsproject.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "audacityteam.org",
      "domains": [
        "audacityteam.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gimp.org",
      "domains": [
        "gimp.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "blender.org",
      "domains": [
        "blender.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "krita.org",
      "domains": [
        "krita.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "inkscape.org",
      "domains": [
        "inkscape.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tinkercad.com",
      "domains": [
        "tinkercad.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "onshape.com",
      "domains": [
        "onshape.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sketchup.com",
      "domains": [
        "sketchup.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "videolan.org",
      "domains": [
        "videolan.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "7-zip.org",
      "domains": [
        "7-zip.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "libreoffice.org",
      "domains": [
        "libreoffice.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bitwarden.com",
      "domains": [
        "bitwarden.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "wix.com",
      "domains": [
        "wix.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "squarespace.com",
      "domains": [
        "squarespace.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "weebly.com",
      "domains": [
        "weebly.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "carrd.co",
      "domains": [
        "carrd.co"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "neocities.org",
      "domains": [
        "neocities.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "blogger.com",
      "domains": [
        "blogger.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sketch.io",
      "domains": [
        "sketch.io"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "autodraw.com",
      "domains": [
        "autodraw.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kleki.com",
      "domains": [
        "kleki.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "jspaint.app",
      "domains": [
        "jspaint.app"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "piskelapp.com",
      "domains": [
        "piskelapp.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "github.com",
      "domains": [
        "github.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gitlab.com",
      "domains": [
        "gitlab.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bitbucket.org",
      "domains": [
        "bitbucket.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "replit.com",
      "domains": [
        "replit.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "codepen.io",
      "domains": [
        "codepen.io"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "jsfiddle.net",
      "domains": [
        "jsfiddle.net"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "codesandbox.io",
      "domains": [
        "codesandbox.io"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "stackblitz.com",
      "domains": [
        "stackblitz.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "glitch.com",
      "domains": [
        "glitch.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "trinket.io",
      "domains": [
        "trinket.io"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "onlinegdb.com",
      "domains": [
        "onlinegdb.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "regex101.com",
      "domains": [
        "regex101.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "vercel.com",
      "domains": [
        "vercel.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "netlify.com",
      "domains": [
        "netlify.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "npmjs.com",
      "domains": [
        "npmjs.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pypi.org",
      "domains": [
        "pypi.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "huggingface.co",
      "domains": [
        "huggingface.co"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "unity.com",
      "domains": [
        "unity.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "unrealengine.com",
      "domains": [
        "unrealengine.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "godotengine.org",
      "domains": [
        "godotengine.org"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gamemaker.io",
      "domains": [
        "gamemaker.io"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "construct.net",
      "domains": [
        "construct.net"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gdevelop.io",
      "domains": [
        "gdevelop.io"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "w3schools.com",
      "domains": [
        "w3schools.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "freecodecamp.org",
      "domains": [
        "freecodecamp.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "codecademy.com",
      "domains": [
        "codecademy.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "leetcode.com",
      "domains": [
        "leetcode.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "hackerrank.com",
      "domains": [
        "hackerrank.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "codewars.com",
      "domains": [
        "codewars.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "codingbat.com",
      "domains": [
        "codingbat.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "exercism.org",
      "domains": [
        "exercism.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "edabit.com",
      "domains": [
        "edabit.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "codingame.com",
      "domains": [
        "codingame.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "adventofcode.com",
      "domains": [
        "adventofcode.com"
      ],
      "eduValue": "eduval_edutainment",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "geeksforgeeks.org",
      "domains": [
        "geeksforgeeks.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "tutorialspoint.com",
      "domains": [
        "tutorialspoint.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "programiz.com",
      "domains": [
        "programiz.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "realpython.com",
      "domains": [
        "realpython.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "python.org",
      "domains": [
        "python.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "javascript.info",
      "domains": [
        "javascript.info"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "theodinproject.com",
      "domains": [
        "theodinproject.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "css-tricks.com",
      "domains": [
        "css-tricks.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "caniuse.com",
      "domains": [
        "caniuse.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "devdocs.io",
      "domains": [
        "devdocs.io"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cppreference.com",
      "domains": [
        "cppreference.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "rust-lang.org",
      "domains": [
        "rust-lang.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "go.dev",
      "domains": [
        "go.dev"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "processing.org",
      "domains": [
        "processing.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "p5js.org",
      "domains": [
        "p5js.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pythontutor.com",
      "domains": [
        "pythontutor.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "sololearn.com",
      "domains": [
        "sololearn.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mimo.org",
      "domains": [
        "mimo.org"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "grasshopper.app",
      "domains": [
        "grasshopper.app"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "kaggle.com",
      "domains": [
        "kaggle.com"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "dev.to",
      "domains": [
        "dev.to"
      ],
      "eduValue": "eduval_educational",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "chatgpt.com",
      "domains": [
        "chatgpt.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "openai.com",
      "domains": [
        "openai.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "claude.ai",
      "domains": [
        "claude.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "anthropic.com",
      "domains": [
        "anthropic.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "notebooklm.google",
      "domains": [
        "notebooklm.google"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "perplexity.ai",
      "domains": [
        "perplexity.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "poe.com",
      "domains": [
        "poe.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "deepseek.com",
      "domains": [
        "deepseek.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "mistral.ai",
      "domains": [
        "mistral.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "grok.com",
      "domains": [
        "grok.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "x.ai",
      "domains": [
        "x.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "meta.ai",
      "domains": [
        "meta.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "pi.ai",
      "domains": [
        "pi.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "you.com",
      "domains": [
        "you.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "phind.com",
      "domains": [
        "phind.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "midjourney.com",
      "domains": [
        "midjourney.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "leonardo.ai",
      "domains": [
        "leonardo.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "ideogram.ai",
      "domains": [
        "ideogram.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "craiyon.com",
      "domains": [
        "craiyon.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "suno.com",
      "domains": [
        "suno.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "udio.com",
      "domains": [
        "udio.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "elevenlabs.io",
      "domains": [
        "elevenlabs.io"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "runwayml.com",
      "domains": [
        "runwayml.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gamma.app",
      "domains": [
        "gamma.app"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "beautiful.ai",
      "domains": [
        "beautiful.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "napkin.ai",
      "domains": [
        "napkin.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "chatpdf.com",
      "domains": [
        "chatpdf.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "magicschool.ai",
      "domains": [
        "magicschool.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "briskteaching.com",
      "domains": [
        "briskteaching.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "gptzero.me",
      "domains": [
        "gptzero.me"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "zerogpt.com",
      "domains": [
        "zerogpt.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "undetectable.ai",
      "domains": [
        "undetectable.ai"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "lovable.dev",
      "domains": [
        "lovable.dev"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "bolt.new",
      "domains": [
        "bolt.new"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "v0.app",
      "domains": [
        "v0.app"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "cursor.com",
      "domains": [
        "cursor.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "windsurf.com",
      "domains": [
        "windsurf.com"
      ],
      "eduValue": "eduval_task",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "character.ai",
      "domains": [
        "character.ai"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "janitorai.com",
      "domains": [
        "janitorai.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "replika.com",
      "domains": [
        "replika.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "talkie-ai.com",
      "domains": [
        "talkie-ai.com"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    },
    {
      "label": "polybuzz.ai",
      "domains": [
        "polybuzz.ai"
      ],
      "eduValue": "eduval_junk",
      "sourceNote": "Known sites list (CLS-22)."
    }
  ],
  "thresholds": {
    "embeddingMinScore": 0.2,
    "ruleMinScore": 0.2,
    "ruleUnknownDominant": 0.5,
    "ruleEntertainmentLow": 0.2,
    "ruleEntertainmentHigh": 0.3,
    "ruleTaskOrEduCeiling": 0.5,
    "ruleTaskMin": 0.3,
    "ruleEducationalMin": 0.3,
    "ruleUnknownFallbackScore": 0.5,
    "junkMargin": 0.04
  },
  "youtubeChannels": [
    {
      "handle": "crashcourse",
      "name": "CrashCourse",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "khanacademy",
      "name": "Khan Academy",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "3blue1brown",
      "name": "3Blue1Brown",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "numberphile",
      "name": "Numberphile",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "computerphile",
      "name": "Computerphile",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "tedtalksdirector",
      "name": "TED",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "tededucation",
      "name": "TED-Ed",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "mathantics",
      "name": "Math Antics",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "theorganicchemistrytutor",
      "name": "The Organic Chemistry Tutor",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "professordaveexplains",
      "name": "Professor Dave Explains",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "freecodecamp",
      "name": "freeCodeCamp.org",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "fireship",
      "name": "Fireship",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "codingtrain",
      "name": "The Coding Train",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "cs50",
      "name": "CS50",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "mitocw",
      "name": "MIT OpenCourseWare",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "harvard",
      "name": "Harvard University",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "stanford",
      "name": "Stanford",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "englishwithlucy",
      "name": "English with Lucy",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "easylanguages",
      "name": "Easy Languages",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "learnenglishwithtv",
      "name": "Learn English With TV Series",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "mathologer",
      "name": "Mathologer",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "blackpenredpen",
      "name": "blackpenredpen",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "pbsspacetime",
      "name": "PBS Space Time",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "historyofeverything",
      "name": "History of Everything",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "simplehistory",
      "name": "Simple History",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "crashcoursekids",
      "name": "Crash Course Kids",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "homeschoolpop",
      "name": "Homeschool Pop",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "freeschool",
      "name": "Free School",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "scishowkids",
      "name": "SciShow Kids",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "numberblocks",
      "name": "Numberblocks",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "alphablocks",
      "name": "Alphablocks",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "jackhartmannkidsmusicchannel",
      "name": "Jack Hartmann Kids Music Channel",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "learningstationmusic",
      "name": "The Learning Station",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "storybots",
      "name": "StoryBots",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "geographynow",
      "name": "Geography Now",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "extracredits",
      "name": "Extra Credits",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "thegeneralist",
      "name": "The General",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "bbcnews",
      "name": "BBC News",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "pbsnewshour",
      "name": "PBS NewsHour",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "apnews",
      "name": "Associated Press",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "reuters",
      "name": "Reuters",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "nbcnews",
      "name": "NBC News",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "cnn",
      "name": "CNN",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "dwnews",
      "name": "DW News",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "sixtysymbols",
      "name": "Sixty Symbols",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "periodicvideos",
      "name": "Periodic Videos",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "nilered",
      "name": "NileRed",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "sabinehossenfelder",
      "name": "Sabine Hossenfelder",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "tomscottgo",
      "name": "Tom Scott",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "practicalengineeringchannel",
      "name": "Practical Engineering",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "engineerguy",
      "name": "engineerguy",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "realengineering",
      "name": "Real Engineering",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "thebrainmaze",
      "name": "The Brain Maze",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "primer",
      "name": "Primer",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "statquest",
      "name": "StatQuest with Josh Starmer",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "sentdex",
      "name": "sentdex",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "traversymedia",
      "name": "Traversy Media",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "programmingwithmosh",
      "name": "Programming with Mosh",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "netninja",
      "name": "Net Ninja",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "webdevsimplified",
      "name": "Web Dev Simplified",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "kurzgesagt",
      "name": "Kurzgesagt – In a Nutshell",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "veritasium",
      "name": "Veritasium",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "vsauce",
      "name": "Vsauce",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "scishow",
      "name": "SciShow",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "smartereveryday",
      "name": "SmarterEveryDay",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "markrober",
      "name": "Mark Rober",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "minutephysics",
      "name": "minutephysics",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "bebsmart",
      "name": "Be Smart",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "besmart",
      "name": "Be Smart",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "kqeddeeplook",
      "name": "Deep Look",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "natgeo",
      "name": "National Geographic",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "bbcearth",
      "name": "BBC Earth",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "animalist",
      "name": "Animalist",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "braincraft",
      "name": "BrainCraft",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "ididathing",
      "name": "I did a thing",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "stuffmadehere",
      "name": "Stuff Made Here",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "tierzoo",
      "name": "TierZoo",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "oversimplified",
      "name": "OverSimplified",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "historymatters",
      "name": "History Matters",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "kingsandgenerals",
      "name": "Kings and Generals",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "realtimehistory",
      "name": "Real Time History",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "cgpgrey",
      "name": "CGP Grey",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "wendoverproductions",
      "name": "Wendover Productions",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "halfasinteresting",
      "name": "Half as Interesting",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "johnnyharris",
      "name": "Johnny Harris",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "polymatter",
      "name": "PolyMatter",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "realifelore",
      "name": "RealLifeLore",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "thoughtty2",
      "name": "Thoughty2",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "lemmino",
      "name": "LEMMiNO",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "nilered2",
      "name": "NileBlue",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "theactionlab",
      "name": "The Action Lab",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "stevespanglerscience",
      "name": "Steve Spangler Science",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "emilyscienceshow",
      "name": "Emily's Wonder Lab",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "blippi",
      "name": "Blippi",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "bluey",
      "name": "Bluey - Official Channel",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "sesamestreet",
      "name": "Sesame Street",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "peekaboo",
      "name": "Peekaboo Kidz",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "nationalgeographickids",
      "name": "Nat Geo Kids",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "sciencemax",
      "name": "Science Max",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "brainson",
      "name": "Brains On!",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "origamiwithjo",
      "name": "Origami with Jo",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "artforkidshub",
      "name": "Art for Kids Hub",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "drawsocute",
      "name": "Draw So Cute",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "5minutecrafts",
      "name": "5-Minute Crafts",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "tastyrecipes",
      "name": "Tasty",
      "eduValue": "eduval_educational"
    },
    {
      "handle": "bingingwithbabish",
      "name": "Babish Culinary Universe",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "joshuaweissman",
      "name": "Joshua Weissman",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "gordonramsay",
      "name": "Gordon Ramsay",
      "eduValue": "eduval_edutainment"
    },
    {
      "handle": "dudeperfect",
      "name": "Dude Perfect",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "mrbeastgaming",
      "name": "MrBeast Gaming",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "dream",
      "name": "Dream",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "technoblade",
      "name": "Technoblade",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "grian",
      "name": "Grian",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "mumbojumbo",
      "name": "Mumbo Jumbo",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "captainsparklez",
      "name": "CaptainSparklez",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "prestonplayz",
      "name": "PrestonPlayz",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "aphmau",
      "name": "Aphmau",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "ldshadowlady",
      "name": "LDShadowLady",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "dantdm",
      "name": "DanTDM",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "stampylonghead",
      "name": "stampylonghead",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "thinknoodles",
      "name": "Thinknoodles",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "markiplier",
      "name": "Markiplier",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "jacksepticeye",
      "name": "jacksepticeye",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "pewdiepie",
      "name": "PewDiePie",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "ssundee",
      "name": "SSundee",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "unspeakable",
      "name": "Unspeakable",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "sidemen",
      "name": "Sidemen",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "ninja",
      "name": "Ninja",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "nba",
      "name": "NBA",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "nfl",
      "name": "NFL",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "espn",
      "name": "ESPN",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "fifa",
      "name": "FIFA",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "premierleague",
      "name": "Premier League",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "vevo",
      "name": "Vevo",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "taylorswift",
      "name": "Taylor Swift",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "billieeilish",
      "name": "Billie Eilish",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "marvel",
      "name": "Marvel Entertainment",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "disney",
      "name": "Disney",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "pixar",
      "name": "Pixar",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "netflix",
      "name": "Netflix",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "cartoonnetwork",
      "name": "Cartoon Network",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "nickelodeon",
      "name": "Nickelodeon",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "pokemon",
      "name": "The Official Pokémon YouTube channel",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "minecraft",
      "name": "Minecraft",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "roblox",
      "name": "Roblox",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "fortnite",
      "name": "Fortnite",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "nintendo",
      "name": "Nintendo of America",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "playstation",
      "name": "PlayStation",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "xbox",
      "name": "Xbox",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "ign",
      "name": "IGN",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "gamespot",
      "name": "GameSpot",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "lofigirl",
      "name": "Lofi Girl",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "cocomelon",
      "name": "Cocomelon - Nursery Rhymes",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "pinkfong",
      "name": "Pinkfong Baby Shark - Kids' Songs & Stories",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "supersimplesongs",
      "name": "Super Simple Songs",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "littlebabybum",
      "name": "Little Baby Bum - Nursery Rhymes",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "gameranx",
      "name": "gameranx",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "smosh",
      "name": "Smosh",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "goodmythicalmorning",
      "name": "Good Mythical Morning",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "corridorcrew",
      "name": "Corridor Crew",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "jubilee",
      "name": "Jubilee",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "theoffice",
      "name": "The Office",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "snl",
      "name": "Saturday Night Live",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "jimmyfallon",
      "name": "The Tonight Show Starring Jimmy Fallon",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "hotones",
      "name": "First We Feast",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "mrbeast",
      "name": "MrBeast",
      "eduValue": "eduval_fun"
    },
    {
      "handle": "ryanstoysreview",
      "name": "Ryan's World",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "ryansworld",
      "name": "Ryan's World",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "vladandniki",
      "name": "Vlad and Niki",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "kidsdianashow",
      "name": "Kids Diana Show",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "likenastya",
      "name": "Like Nastya",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "cooltoys",
      "name": "CoolToys",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "toyspursuit",
      "name": "Toys Pursuit",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "familyfuntoys",
      "name": "Family Fun Toys",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "unboxingsurpriseeggs",
      "name": "Surprise Eggs",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "skibiditoilet",
      "name": "DaFuq!?Boom!",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "dafuqboom",
      "name": "DaFuq!?Boom!",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "nelkboys",
      "name": "Nelk",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "faze",
      "name": "FaZe Clan",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "loganpaul",
      "name": "Logan Paul",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "jakepaul",
      "name": "Jake Paul",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "kspfaze",
      "name": "KSI",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "ksi",
      "name": "KSI",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "prankvsprank",
      "name": "PrankvsPrank",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "failarmy",
      "name": "FailArmy",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "dramaalert",
      "name": "DramaAlert",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "keemstar",
      "name": "Keemstar",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "pewnews",
      "name": "PewNews",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "zhc",
      "name": "ZHC",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "airrack",
      "name": "Airrack",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "stokestwins",
      "name": "Stokes Twins",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "alanchikinchow",
      "name": "Alan Chikin Chow",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "brentrivera",
      "name": "Brent Rivera",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "lankybox",
      "name": "LankyBox",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "sssniperwolf",
      "name": "SSSniperWolf",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "danielbrothers",
      "name": "The Daniel Brothers",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "fgteev",
      "name": "FGTeeV",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "ninjakidz",
      "name": "Ninja Kidz TV",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "bethenyandme",
      "name": "Beth",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "tiktokcompilations",
      "name": "TikTok Compilations",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "bestfails",
      "name": "Best Fails",
      "eduValue": "eduval_junk"
    },
    {
      "handle": "google",
      "name": "Google",
      "eduValue": "eduval_task"
    },
    {
      "handle": "microsoft",
      "name": "Microsoft",
      "eduValue": "eduval_task"
    },
    {
      "handle": "zoom",
      "name": "Zoom",
      "eduValue": "eduval_task"
    },
    {
      "handle": "canva",
      "name": "Canva",
      "eduValue": "eduval_task"
    },
    {
      "handle": "notion",
      "name": "Notion",
      "eduValue": "eduval_task"
    }
  ],
  "youtubeGenres": [
    {
      "genre": "Education",
      "eduValue": "eduval_educational"
    },
    {
      "genre": "Science & Technology",
      "eduValue": "eduval_educational"
    }
  ]
};
