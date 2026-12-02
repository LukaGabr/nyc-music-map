import type { Place } from "../types/place";

// All places shown on the map.
export const places: Place[] = [
  {
    id: "cbgb",
    name: "CBGB (former site)",
    address: "315 Bowery, New York, NY 10003",
    latitude: 40.7253, // approximate, please verify
    longitude: -73.9921, // approximate, please verify
    category: "venue",
    artists: ["Ramones", "Television", "Patti Smith", "Blondie", "Talking Heads"],
    works: [],
    genres: ["punk", "new wave", "rock"],
    decades: ["1970s", "1980s", "1990s", "2000s"],
    // 315 Bowery is on the street's east side (East Village); the far curb is Greenwich Village.
    neighborhoods: ["East Village", "Greenwich Village"],
    borough: "Manhattan",
    shortDescription:
      "The Bowery club where New York punk and new wave took shape in the mid-1970s.",
    story: [
      "Hilly Kristal opened CBGB at 315 Bowery in December 1973. The full name, CBGB & OMFUG, stood for 'Country, Bluegrass, Blues and Other Music for Uplifting Gormandizers', because Kristal first planned to book country and bluegrass.",
      "In 1974 Television persuaded Kristal to let them play, and the Ramones followed later that year. The Patti Smith Group debuted there in 1975, and Talking Heads, Blondie and many others used the club as a launching pad.",
      "CBGB closed on October 15, 2006, after a final set by Patti Smith. In 2008 the space reopened as a John Varvatos clothing store.",
    ].join("\n\n"),
    sources: [
      {
        label: "Time Out New York: CBGB's legacy 50 years later (2023)",
        url: "https://www.timeout.com/newyork/news/nycs-legendary-cbgb-still-leaves-a-powerful-legacy-50-years-later-122023",
      },
      {
        label: "Encyclopaedia Britannica: CBGB",
        url: "https://www.britannica.com/topic/CBGB-1688333",
      },
    ],
    status: "closed",
    publicAccess: false,
    verified: false,
  },
  {
    id: "electric-lady-studios",
    name: "Electric Lady Studios",
    address: "52 West 8th Street, New York, NY 10011",
    latitude: 40.7339, // approximate, please verify
    longitude: -73.9988, // approximate, please verify
    category: "studio",
    artists: ["Jimi Hendrix", "Led Zeppelin", "Stevie Wonder", "The Clash", "Daft Punk"],
    works: [
      "Houses of the Holy (Led Zeppelin)",
      "Fulfillingness' First Finale (Stevie Wonder)",
      "Combat Rock (The Clash)",
      "Get Lucky (Daft Punk)",
    ],
    genres: ["rock", "soul", "punk", "electronic"],
    decades: ["1970s", "1980s", "1990s", "2000s", "2010s", "2020s"],
    neighborhoods: ["Greenwich Village"],
    borough: "Manhattan",
    shortDescription:
      "The recording studio Jimi Hendrix built in Greenwich Village, still in use today.",
    story: [
      "In 1969 Jimi Hendrix and his manager bought the Generation Club, a music club in the basement of 52 West 8th Street, and turned it into a recording studio. It opened on August 26, 1970, and was described at the time as the only studio owned by a recording artist.",
      "Hendrix used it for less than a month. He died on September 18, 1970.",
      "The studio kept going and has hosted decades of major recordings, from Led Zeppelin's Houses of the Holy and Stevie Wonder's Fulfillingness' First Finale to The Clash's Combat Rock and Daft Punk's 'Get Lucky'.",
    ].join("\n\n"),
    sources: [
      {
        label: "NPR: 50 years later, Electric Lady Studios is still an artistic haven (2020)",
        url: "https://www.npr.org/2020/08/26/906016218/50-years-later-jimi-hendrixs-electric-lady-studios-is-still-an-artistic-haven",
      },
      {
        label: "6sqft / Village Preservation: history of Electric Lady Studios (2017)",
        url: "https://www.6sqft.com/the-long-cultural-and-musical-history-of-jimi-hendrixs-electric-lady-studios-in-greenwich-village/",
      },
    ],
    status: "open",
    publicAccess: false,
    verified: false,
  },
  {
    id: "physical-graffiti-building",
    name: "Physical Graffiti building",
    address: "96–98 St. Marks Place, New York, NY 10009",
    latitude: 40.7272, // approximate, please verify
    longitude: -73.9858, // approximate, please verify
    category: "album_location",
    artists: ["Led Zeppelin", "The Rolling Stones"],
    works: [
      "Physical Graffiti (Led Zeppelin)",
      "Waiting on a Friend (The Rolling Stones, music video)",
    ],
    genres: ["rock"],
    decades: ["1970s", "1980s"],
    neighborhoods: ["East Village"],
    borough: "Manhattan",
    shortDescription:
      "The pair of tenement buildings pictured on the cover of Led Zeppelin's 1975 album Physical Graffiti.",
    story: [
      "Designer Peter Corriston chose the two side-by-side apartment buildings at 96 and 98 St. Marks Place for the cover of Led Zeppelin's 1975 double album Physical Graffiti. The cover used die-cut windows, which were hard to manufacture and delayed the album's release.",
      "The buildings are five stories tall, but one floor was cropped out so the image would fit the square album shape.",
      "In 1981 the same stoop appeared in the Rolling Stones' video for 'Waiting on a Friend', with Mick Jagger waiting for Keith Richards. The buildings are still standing and are mostly private apartments.",
    ].join("\n\n"),
    sources: [
      {
        label: "Atlas Obscura: Physical Graffiti Building",
        url: "https://atlasobscura.com/places/physical-graffiti-building",
      },
      {
        label: "American Songwriter: the story behind the Physical Graffiti cover (2022)",
        url: "https://americansongwriter.com/the-little-known-story-behind-led-zeppelins-physical-graffiti-album-cover",
      },
    ],
    status: "open",
    publicAccess: false,
    verified: false,
  },
  {
    id: "cafe-wha",
    name: "Café Wha?",
    address: "115 MacDougal Street, New York, NY 10012",
    latitude: 40.7301, // approximate, please verify
    longitude: -74.0003, // approximate, please verify
    category: "venue",
    artists: ["Bob Dylan", "Jimi Hendrix", "Bruce Springsteen"],
    works: [],
    genres: ["folk", "rock"],
    decades: ["1950s", "1960s"],
    neighborhoods: ["Greenwich Village"],
    borough: "Manhattan",
    shortDescription:
      "A basement club on MacDougal Street where young Bob Dylan and Jimi Hendrix played in the 1960s.",
    story: [
      "Manny Roth opened Café Wha? around 1959 in a basement space on MacDougal Street, one of the busiest blocks of the Greenwich Village coffeehouse scene.",
      "Bob Dylan went there on the day he first arrived in New York from Minnesota, according to the National Park Service.",
      "A few years later a guitarist calling himself Jimmy James played in the house band. Chas Chandler of the Animals first saw him there, and the guitarist became known as Jimi Hendrix. The club still operates today with live music.",
    ].join("\n\n"),
    sources: [
      {
        label: "National Park Service (Stonewall NM): MacDougal Street",
        url: "https://www.nps.gov/ston/learn/historyculture/macdougalstreet.htm",
      },
      {
        label: "InsideHook: the history of Cafe Wha? (2017)",
        url: "https://www.insidehook.com/culture/history-new-york-city-haunt-cafe-wha-dylan-hendrix-performed",
      },
    ],
    status: "open",
    publicAccess: true,
    verified: false,
  },
  {
    id: "washington-square-park-folk",
    name: "Washington Square Park (folk scene)",
    address: "Washington Square Park, New York, NY 10012",
    latitude: 40.7308, // approximate (central fountain), please verify
    longitude: -73.9973, // approximate (central fountain), please verify
    category: "historic_spot",
    artists: ["Dave Van Ronk", "Happy Traum", "Roger Sprung"],
    works: [],
    genres: ["folk"],
    decades: ["1940s", "1950s", "1960s"],
    neighborhoods: ["Greenwich Village"],
    borough: "Manhattan",
    shortDescription:
      "The park where folk musicians gathered on Sundays and protested a 1961 ban on singing.",
    story: [
      "From the 1940s through the 1960s, folk musicians gathered around the fountain in Washington Square Park on Sunday afternoons to play and trade songs. Players such as Dave Van Ronk, Happy Traum and Roger Sprung were part of the scene.",
      "In spring 1961 the Parks Department, under Commissioner Newbold Morris, refused the musicians' permit. On Sunday, April 9, 1961, folk singers and supporters organized by Izzy Young of the Folklore Center gathered anyway, and police broke up the crowd. A tabloid headline called it '3,000 Beatniks Riot in Village'.",
      "After public pressure, the city backed down and the Sunday music returned. Music is still a regular part of the park today.",
    ].join("\n\n"),
    sources: [
      {
        label: "NPR: How the 'Beatnik Riot' helped kick off the '60s (2011)",
        url: "https://www.npr.org/2011/04/09/135240040/how-the-beatnik-riot-helped-kick-off-the-60s",
      },
      {
        label: "Museum of the City of New York blog: Banjos, mandolins, cats and dogs (2015)",
        url: "https://blog.mcny.org/2015/05/19/banjos-mandolins-cats-and-dogs/",
      },
      {
        label: "Washington Square Park Blog: the 1961 folk riot, 60 years ago (2021)",
        url: "https://www.washingtonsquareparkblog.com/2021/04/28/washington-square-park-1961-folk-riot-60-years-ago/",
      },
    ],
    status: "open",
    publicAccess: true,
    verified: false,
  },
];
