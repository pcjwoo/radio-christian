/** Bible verses about praise and the Word going out, King James Version (public domain). One shows in About. */

export interface Verse {
  text: string;
  reference: string;
}

export const VERSES: readonly Verse[] = [
  {
    text: "Sing unto him, sing psalms unto him, talk ye of all his wondrous works.",
    reference: "1 Chronicles 16:9",
  },
  {
    text: "Their line is gone out through all the earth, and their words to the end of the world.",
    reference: "Psalm 19:4",
  },
  {
    text: "Sing unto the LORD, O ye saints of his, and give thanks at the remembrance of his holiness.",
    reference: "Psalm 30:4",
  },
  {
    text: "Sing unto him a new song; play skilfully with a loud noise.",
    reference: "Psalm 33:3",
  },
  {
    text: "I will bless the LORD at all times: his praise shall continually be in my mouth.",
    reference: "Psalm 34:1",
  },
  {
    text: "And he hath put a new song in my mouth, even praise unto our God: many shall see it, and fear, and shall trust in the LORD.",
    reference: "Psalm 40:3",
  },
  {
    text: "Yet the LORD will command his lovingkindness in the day time, and in the night his song shall be with me, and my prayer unto the God of my life.",
    reference: "Psalm 42:8",
  },
  {
    text: "Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.",
    reference: "Psalm 46:10",
  },
  {
    text: "My heart is fixed, O God, my heart is fixed: I will sing and give praise.",
    reference: "Psalm 57:7",
  },
  {
    text: "But I will sing of thy power; yea, I will sing aloud of thy mercy in the morning: for thou hast been my defence and refuge in the day of my trouble.",
    reference: "Psalm 59:16",
  },
  {
    text: "Because thou hast been my help, therefore in the shadow of thy wings will I rejoice.",
    reference: "Psalm 63:7",
  },
  {
    text: "Make a joyful noise unto God, all ye lands",
    reference: "Psalm 66:1",
  },
  {
    text: "I will praise the name of God with a song, and will magnify him with thanksgiving.",
    reference: "Psalm 69:30",
  },
  {
    text: "I will sing of the mercies of the LORD for ever: with my mouth will I make known thy faithfulness to all generations.",
    reference: "Psalm 89:1",
  },
  {
    text: "It is a good thing to give thanks unto the LORD, and to sing praises unto thy name, O Most High",
    reference: "Psalm 92:1",
  },
  {
    text: "O come, let us sing unto the LORD: let us make a joyful noise to the rock of our salvation.",
    reference: "Psalm 95:1",
  },
  {
    text: "O sing unto the LORD a new song: sing unto the LORD, all the earth.",
    reference: "Psalm 96:1",
  },
  {
    text: "Make a joyful noise unto the LORD, all the earth: make a loud noise, and rejoice, and sing praise.",
    reference: "Psalm 98:4",
  },
  {
    text: "Make a joyful noise unto the LORD, all ye lands.",
    reference: "Psalm 100:1",
  },
  {
    text: "Serve the LORD with gladness: come before his presence with singing.",
    reference: "Psalm 100:2",
  },
  {
    text: "I will sing unto the LORD as long as I live: I will sing praise to my God while I have my being.",
    reference: "Psalm 104:33",
  },
  {
    text: "The LORD is my strength and song, and is become my salvation.",
    reference: "Psalm 118:14",
  },
  {
    text: "While I live will I praise the LORD: I will sing praises unto my God while I have any being.",
    reference: "Psalm 146:2",
  },
  {
    text: "Praise ye the LORD: for it is good to sing praises unto our God; for it is pleasant; and praise is comely.",
    reference: "Psalm 147:1",
  },
  {
    text: "Praise ye the LORD. Sing unto the LORD a new song, and his praise in the congregation of saints.",
    reference: "Psalm 149:1",
  },
  {
    text: "Praise him with the sound of the trumpet: praise him with the psaltery and harp.",
    reference: "Psalm 150:3",
  },
  {
    text: "Let every thing that hath breath praise the LORD. Praise ye the LORD.",
    reference: "Psalm 150:6",
  },
  {
    text: "Sing unto the LORD; for he hath done excellent things: this is known in all the earth.",
    reference: "Isaiah 12:5",
  },
  {
    text: "How beautiful upon the mountains are the feet of him that bringeth good tidings, that publisheth peace; that bringeth good tidings of good, that publisheth salvation; that saith unto Zion, Thy God reigneth!",
    reference: "Isaiah 52:7",
  },
  {
    text: "The LORD thy God in the midst of thee is mighty; he will save, he will rejoice over thee with joy; he will rest in his love, he will joy over thee with singing.",
    reference: "Zephaniah 3:17",
  },
  {
    text: "And he said unto them, Go ye into all the world, and preach the gospel to every creature.",
    reference: "Mark 16:15",
  },
  {
    text: "Glory to God in the highest, and on earth peace, good will toward men.",
    reference: "Luke 2:14",
  },
  {
    text: "And at midnight Paul and Silas prayed, and sang praises unto God: and the prisoners heard them.",
    reference: "Acts 16:25",
  },
  {
    text: "So then faith cometh by hearing, and hearing by the word of God.",
    reference: "Romans 10:17",
  },
  {
    text: "Speaking to yourselves in psalms and hymns and spiritual songs, singing and making melody in your heart to the Lord",
    reference: "Ephesians 5:19",
  },
  {
    text: "Let the word of Christ dwell in you richly in all wisdom; teaching and admonishing one another in psalms and hymns and spiritual songs, singing with grace in your hearts to the Lord.",
    reference: "Colossians 3:16",
  },
  {
    text: "Is any among you afflicted? let him pray. Is any merry? let him sing psalms.",
    reference: "James 5:13",
  },
  {
    text: "And they sing the song of Moses the servant of God, and the song of the Lamb, saying, Great and marvellous are thy works, Lord God Almighty; just and true are thy ways, thou King of saints.",
    reference: "Revelation 15:3",
  },
];

let index: number | null = null;

/** One verse per page load, the same one each time About opens. */
export function getVerse(): Verse {
  index ??= Math.floor(Math.random() * VERSES.length);
  return VERSES[index];
}
