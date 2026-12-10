// Friday Lime at Room 43: the public facts, exactly as the three Room 43 flyers
// print them. Used by /friday-lime, the /events card and the footer.
//
// The flyers give no start time, cover or food, so none is published here.
// Note the address: these flyers say 1001 E. 43rd St., while the Bad Like Di
// 90's Thursday flyers give Room 43 as 1039–1043 E. 43rd St.

export const FRIDAY_LIME = {
  name: "Friday Lime at Room 43",
  path: "/friday-lime",
  presenter: "Prestige Promotions",
  tagline: "Chicago's Friday Afterwork Caribbean Party",
  description:
    "Friday Lime at Room 43: Chicago's Friday afterwork Caribbean party, presented by Prestige Promotions. Soca, reggae, Afrobeats and amapiano every Friday at 1001 E. 43rd St., Chicago.",
  genres: ["Soca", "Reggae", "Afrobeats", "Amapiano"],
  venue: {
    name: "Room 43",
    street: "1001 E. 43rd St.",
    city: "Chicago",
    region: "IL",
    postalCode: "60653",
    line: "1001 E. 43rd St., Chicago, IL 60653",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Room+43+1001+E+43rd+St+Chicago+IL+60653",
    siteUrl: "https://www.normansbistro.com/room-43",
  },
} as const;
