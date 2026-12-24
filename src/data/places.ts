import type { Place } from "../types/place";

// All places shown on the map.
export const places: Place[] = [
  {
    id: "cbgb",
    name: "CBGB (former site)",
    address: "315 Bowery, New York, NY 10003",
    latitude: 40.725199,
    longitude: -73.992002,
    category: "venue",
    artists: ["Patti Smith", "Television", "Ramones", "Talking Heads", "Blondie"],
    works: [],
    genres: ["punk", "new wave", "rock"],
    decades: ["1970s", "1980s", "1990s", "2000s"],
    neighborhoods: ["East Village"],
    borough: "Manhattan",
    shortDescription: "The Bowery club where New York punk found its home, from 1973 to 2006.",
    story: [
      'In December 1973, Hilly Kristal opened a small bar at 315 Bowery, on the corner of Bleecker Street. He called it CBGB & OMFUG, short for "Country, Bluegrass, Blues and Other Music for Uplifting Gormandizers", because he planned to book country and bluegrass acts.',
      'Instead, the club became the home of a new sound. Television, the Ramones, the Patti Smith Group, Talking Heads and Blondie all played there early on, and by 1975 the word "punk" was being used for the scene that grew up around CBGB.',
      'After a long dispute over the lease with the Bowery Residents Committee, which owned the building, the club had to leave. Patti Smith headlined the final concert on October 15, 2006, ending with the song "Elegie", and the club closed at the end of that month. A John Varvatos clothing store occupies the space today.',
    ].join("\n\n"),
    sources: [
      {
        label: "Billboard: CBGB hosting final concert (2006)",
        url: "https://www.billboard.com/music/music-news/new-york-club-cbgb-hosting-final-concert-1349098/",
      },
      {
        label: "Time Out New York: CBGB's legacy 50 years later (2023)",
        url: "https://www.timeout.com/newyork/news/nycs-legendary-cbgb-still-leaves-a-powerful-legacy-50-years-later-122023",
      },
      {
        label: "Encyclopaedia Britannica: CBGB",
        url: "https://www.britannica.com/topic/CBGB-1688333",
      },
      {
        label: "EV Grieve: 315 Bowery remains John Varvatos (2021)",
        url: "https://evgrieve.com/2021/11/surfs-up-for-patagonia-on-bowery.html",
      },
    ],
    status: "closed",
    publicAccess: true,
    music: {
      title: "Blitzkrieg Bop",
      artist: "Ramones",
      spotifyUrl: "https://open.spotify.com/track/4KcH1ZRV2W1q7Flq0QqC76",
      appleMusicUrl: "https://music.apple.com/us/song/blitzkrieg-bop/847974884",
    },
    verified: true,
  },
  {
    id: "electric-lady-studios",
    name: "Electric Lady Studios",
    address: "52 West 8th Street, New York, NY 10011",
    latitude: 40.73324,
    longitude: -73.99887,
    category: "studio",
    artists: ["Jimi Hendrix", "Led Zeppelin", "Stevie Wonder", "The Rolling Stones", "Patti Smith"],
    works: ["Houses of the Holy (Led Zeppelin)"],
    genres: ["rock", "soul", "punk"],
    decades: ["1970s", "1980s", "1990s", "2000s", "2010s", "2020s"],
    neighborhoods: ["Greenwich Village"],
    borough: "Manhattan",
    shortDescription:
      "The recording studio Jimi Hendrix built in Greenwich Village, still making records today.",
    story: [
      "In 1968, Jimi Hendrix and his manager bought The Generation, a closed nightclub at 52 West 8th Street where Hendrix had often jammed. He first wanted to reopen it as a club, but his engineer Eddie Kramer and adviser Jim Marron convinced him to build a professional recording studio instead. It was the only studio owned by a recording artist at the time.",
      "Electric Lady opened with a party on August 26, 1970. Hendrix died on September 18, less than a month later.",
      "The studio kept going without him. Led Zeppelin, Stevie Wonder, the Rolling Stones and Patti Smith recorded there in the 1970s, and it is still a working studio today.",
    ].join("\n\n"),
    sources: [
      {
        label: "Electric Lady Studios: History",
        url: "https://electricladystudios.com/history/",
      },
      {
        label: "NPR: 50 years later, Electric Lady Studios is still an artistic haven (2020)",
        url: "https://www.npr.org/2020/08/26/906016218/50-years-later-jimi-hendrixs-electric-lady-studios-is-still-an-artistic-haven",
      },
      {
        label: "6sqft / Village Preservation: history of Electric Lady Studios (2017)",
        url: "https://www.6sqft.com/the-long-cultural-and-musical-history-of-jimi-hendrixs-electric-lady-studios-in-greenwich-village/",
      },
      {
        label: "NYC Tourism: Electric Lady Studios",
        url: "https://www.nyctourism.com/attractions-tours/electric-lady-studios/",
      },
    ],
    status: "open",
    publicAccess: false,
    music: {
      title: "Dolly Dagger",
      artist: "Jimi Hendrix",
      spotifyUrl: "https://open.spotify.com/track/3MVlhL1rYZASHQ5yS8u2XF",
      appleMusicUrl: "https://music.apple.com/us/song/dolly-dagger/344803507",
    },
    verified: true,
  },
  {
    id: "physical-graffiti-building",
    name: "Physical Graffiti building",
    address: "96–98 St. Marks Place, New York, NY 10009",
    latitude: 40.727323,
    longitude: -73.984815,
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
      "The pair of East Village tenements on the cover of Led Zeppelin's 1975 album Physical Graffiti.",
    story: [
      "The two five-story tenements at 96 and 98 St. Marks Place, between First Avenue and Avenue A, became famous as the cover of Led Zeppelin's double album Physical Graffiti, released on February 24, 1975.",
      "Designer Peter Corriston removed the fourth floor so the buildings would fit the square cover, and cut out the windows so the inner sleeves showed through: the album title in one version, a crowd of characters in another. The design was so hard to manufacture that it delayed the album's release. The music itself was mixed at Electric Lady Studios, about a mile away in Greenwich Village.",
      'In 1981 the same stoop appeared in the Rolling Stones\' video for "Waiting on a Friend", with Mick Jagger waiting there for Keith Richards. The buildings are private apartments, so enjoy them from the sidewalk.',
    ].join("\n\n"),
    sources: [
      {
        label: "Led Zeppelin: official discography, Physical Graffiti",
        url: "https://discography.ledzeppelin.com/pg",
      },
      {
        label: "Village Preservation: Physical Graffiti, East meets West (2014)",
        url: "https://villagepreservation.org/2014/02/23/led-zeppelins-physical-graffiti-east-meets-west-village-that-is/",
      },
      {
        label: "American Songwriter: the story behind the Physical Graffiti cover (2022)",
        url: "https://americansongwriter.com/the-little-known-story-behind-led-zeppelins-physical-graffiti-album-cover/",
      },
      {
        label: "Atlas Obscura: Physical Graffiti Building",
        url: "https://www.atlasobscura.com/places/physical-graffiti-building",
      },
    ],
    status: "open",
    publicAccess: false,
    music: {
      title: "Physical Graffiti",
      artist: "Led Zeppelin",
      spotifyUrl: "https://open.spotify.com/album/4Q7cPyiP8cMIlUEHAqeYfd",
      appleMusicUrl: "https://music.apple.com/us/album/physical-graffiti-remastered/580707980",
    },
    verified: true,
  },
  {
    id: "cafe-wha",
    name: "Café Wha?",
    address: "115 MacDougal Street, New York, NY 10012",
    latitude: 40.730092,
    longitude: -74.000557,
    category: "venue",
    artists: ["Bob Dylan", "Jimi Hendrix", "Bruce Springsteen"],
    works: [],
    genres: ["folk", "rock"],
    decades: ["1950s", "1960s"],
    neighborhoods: ["Greenwich Village"],
    borough: "Manhattan",
    shortDescription:
      "A basement club on MacDougal Street where Bob Dylan and Jimi Hendrix played early in their careers.",
    story: [
      'In 1959, Manny Roth turned a basement on MacDougal Street, once part of an old horse stable, into a coffee house he called Café Wha?. The name was a shortened "what", meant to sound surprised.',
      'Bob Dylan came here on his first day in New York in 1961, after hitchhiking from Minnesota. It was "hootenanny" night, when anyone could get up and sing, so he played a few Woody Guthrie songs. His first regular job at the club was backing other singers on harmonica.',
      "In the mid-1960s, Jimi Hendrix led the house band here under the name Jimmy James, with a group called the Blue Flames. In 1966, Chas Chandler of the Animals saw him play at the club. A teenage Bruce Springsteen also played here with his band, the Castiles. Café Wha? later closed and reopened under a new owner, and it still hosts live music today.",
    ].join("\n\n"),
    sources: [
      {
        label: "National Park Service (Stonewall NM): MacDougal Street",
        url: "https://www.nps.gov/ston/learn/historyculture/macdougalstreet.htm",
      },
      {
        label: "Café Wha?: About (history text from The New York Times)",
        url: "https://www.cafewha.com/about",
      },
      {
        label: "Rolling Stone: Fifty years ago today, Bob Dylan arrived in New York",
        url: "https://www.rollingstone.com/music/music-news/fifty-years-ago-today-bob-dylan-arrived-in-new-york-251722/",
      },
      {
        label: "Ultimate Classic Rock: Chas Chandler and Jimi Hendrix",
        url: "https://ultimateclassicrock.com/chas-chandler-jimi-hendrix/",
      },
    ],
    status: "open",
    publicAccess: true,
    music: {
      title: "Song to Woody",
      artist: "Bob Dylan",
      spotifyUrl: "https://open.spotify.com/track/4Hv1yt61licHdnn14smKK7",
      appleMusicUrl: "https://music.apple.com/us/song/song-to-woody/159476180",
    },
    verified: true,
  },
  {
    id: "washington-square-park-folk",
    name: "Washington Square Park (folk scene)",
    address:
      "Washington Square Park (5th Ave / Waverly Pl / W 4th St / MacDougal St), New York, NY 10012",
    latitude: 40.730822,
    longitude: -73.997456,
    category: "historic_spot",
    artists: ["Dave Van Ronk", "Happy Traum"],
    works: [],
    genres: ["folk"],
    decades: ["1950s", "1960s"],
    neighborhoods: ["Greenwich Village"],
    borough: "Manhattan",
    shortDescription:
      "The park where folk singers gathered every Sunday, and fought for their right to sing in 1961.",
    story: [
      "In the 1950s and 1960s, folk musicians gathered in Washington Square Park every Sunday afternoon. Groups played guitars, banjos and mandolins by the Arch or around the rim of the fountain, and folk singers like Dave Van Ronk and Happy Traum were part of the scene.",
      'In the spring of 1961, Parks Commissioner Newbold Morris refused to give the musicians their permit. On Sunday, April 9, 1961, they came anyway. Izzy Young of the Folklore Center helped organize the protest, the police made arrests, and filmmaker Dan Drasin captured the day in a short film called "Sunday". The day became known as the "Beatnik Riot".',
      "The protest worked. The city backed down, the musicians got their permit, and the Sunday music came back to the park.",
    ].join("\n\n"),
    sources: [
      {
        label: "NPR: How the 'Beatnik Riot' helped kick off the '60s (2011)",
        url: "https://www.npr.org/2011/04/09/135240040/how-the-beatnik-riot-helped-kick-off-the-60s",
      },
      {
        label: "Museum of the City of New York: Banjos, Mandolins, Cats, and Dogs (2015)",
        url: "https://blog.mcny.org/2015/05/19/banjos-mandolins-cats-and-dogs/",
      },
      {
        label: "Village Preservation: Where the Beats Sang (2025)",
        url: "https://villagepreservation.org/2025/04/11/where-the-beats-sang-washington-squares-forgotten-protest/",
      },
      {
        label: "NYC Parks: Washington Square Park Folk Festival (2011)",
        url: "https://www.nycgovparks.org/news/daily-plant?id=22504",
      },
    ],
    status: "open",
    publicAccess: true,
    music: {
      title: "Hang Me, Oh Hang Me",
      artist: "Dave Van Ronk",
      spotifyUrl: "https://open.spotify.com/track/5QjuTblPokfD03fkfHUuVK",
      appleMusicUrl: "https://music.apple.com/us/song/hang-me-oh-hang-me/1440947199",
    },
    verified: true,
  },
  {
    id: "jimi-hendrix-way",
    name: "Jimi Hendrix Way",
    address: "West 8th Street and Sixth Avenue, New York, NY 10011",
    latitude: 40.733487,
    longitude: -73.999538,
    category: "tribute",
    artists: ["Jimi Hendrix"],
    works: [],
    genres: ["rock"],
    decades: ["2020s"],
    neighborhoods: ["Greenwich Village"],
    borough: "Manhattan",
    shortDescription:
      "The corner where West 8th Street was co-named Jimi Hendrix Way in 2026, near the studio he founded.",
    story: [
      'A section of West 8th Street in Greenwich Village carries the honorary name "Jimi Hendrix Way." The permanent green street sign stands at the corner of Sixth Avenue and West 8th Street, near Electric Lady Studios, the recording studio Hendrix founded.',
      "The name became official at a ceremony on June 10, 2026, after a temporary sign had first gone up outside the studio in 2024. According to Time Out, the effort began with a local petition inside the studio shortly after Hendrix's death in 1970.",
    ].join("\n\n"),
    sources: [
      {
        label: "Experience Hendrix: NYC to co-name West 8th Street for Jimi Hendrix (2026)",
        url: "https://www.jimihendrix.com/news/nyc-to-co-name-west-8th-street-for-jimi-hendrix-following-weather-delay-launching-national-education-partnership-with-experience-hendrix-l-l-c-and-stevie-van-zandts-teachrock-at-the-histor/",
      },
      {
        label: "Time Out: West 8th Street has now been named after Jimi Hendrix (2026)",
        url: "https://www.timeout.com/newyork/news/west-8th-street-in-the-west-village-has-now-been-named-after-jimi-hendrix-061526",
      },
      {
        label: "CBS New York: NYC street renamed for Jimi Hendrix (2024)",
        url: "https://www.cbsnews.com/newyork/news/nyc-street-renamed-for-jimi-hendrix/",
      },
    ],
    status: "open",
    publicAccess: true,
    music: {
      title: "Voodoo Child (Slight Return)",
      artist: "Jimi Hendrix",
      spotifyUrl: "https://open.spotify.com/track/2AxCeJ6PSsBYiTckM0HLY7",
      appleMusicUrl: "https://music.apple.com/us/song/voodoo-child-slight-return/357653347",
    },
    verified: true,
  },
  {
    id: "strawberry-fields",
    name: "Strawberry Fields",
    address:
      "Strawberry Fields in Central Park (Central Park West / W 72nd St), New York, NY 10023",
    latitude: 40.775762,
    longitude: -73.975211,
    category: "tribute",
    artists: ["John Lennon"],
    works: ["Strawberry Fields Forever (The Beatles)", "Imagine (John Lennon)"],
    genres: ["rock"],
    decades: ["1980s"],
    neighborhoods: ["Central Park"],
    borough: "Manhattan",
    shortDescription:
      "The John Lennon memorial in Central Park, across from the Dakota, home of the Imagine mosaic.",
    story: [
      'Strawberry Fields is a memorial to John Lennon in Central Park, near the West 72nd Street entrance and across from the Dakota, the apartment building where Lennon and Yoko Ono lived. It takes its name from the Beatles\' 1967 song "Strawberry Fields Forever."',
      'Lennon was shot and killed in front of the Dakota on December 8, 1980. The City Council named this part of the park Strawberry Fields in March 1981, and after a redesign funded by Yoko Ono and led by landscape architect Bruce Kelly, it was dedicated on October 9, 1985, the 45th anniversary of Lennon\'s birth. Its best-known feature is a black and white mosaic with the word "Imagine," a gift from the city of Naples, Italy.',
    ].join("\n\n"),
    sources: [
      {
        label: "Central Park Conservancy: Strawberry Fields",
        url: "https://www.centralparknyc.org/locations/strawberry-fields",
      },
      {
        label: "NYC Parks: Imagine (Strawberry Fields)",
        url: "https://www.nycgovparks.org/parks/central-park/monuments/764",
      },
    ],
    status: "open",
    publicAccess: true,
    music: {
      title: "Imagine",
      artist: "John Lennon",
      spotifyUrl: "https://open.spotify.com/track/7pKfPomDEeI4TPT6EOYjn9",
      appleMusicUrl: "https://music.apple.com/us/song/imagine/721275427",
    },
    verified: true,
  },
];
