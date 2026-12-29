// Search and social metadata, and the questions shown at the bottom of the page.
export const SITE = {
  slug: "airport",
  name: "NYC Airport",
  url: "https://nycnow.app/airport",
  title: "How to Get to JFK, LaGuardia & Newark by Train or Bus",
  description: "Train and bus routes to JFK, LaGuardia and Newark with fares: $11.75 to JFK by subway, $3 to LaGuardia, $17.25 to Newark from Penn Station.",
  tagline: "Compares public transit routes from New York City to JFK, LaGuardia and Newark.",
};

export const FAQ: Array<{ q: string; a: string }> = [
  {
    "q": "How do I get to JFK by train from Manhattan?",
    "a": "Take the LIRR from Penn Station or Grand Central Madison to Jamaica, then the AirTrain: about 30 minutes, $14 off-peak or $16 peak. Or take the E to Sutphin Blvd, then the AirTrain: about 50 to 55 minutes, $11.75."
  },
  {
    "q": "How much is the AirTrain at JFK, and do kids pay?",
    "a": "It is $8.75 each way between the airport and Jamaica or Howard Beach. Children under 5 ride free. Riding between terminals is free."
  },
  {
    "q": "What is the cheapest way to JFK from Brooklyn?",
    "a": "The subway, then the AirTrain, for $11.75. From Downtown Brooklyn, take a Far Rockaway-bound A from Hoyt-Schermerhorn to Howard Beach (not a Lefferts Blvd A) and allow 60 minutes or more. From Bushwick or East Williamsburg, take the J or Z to Jamaica, about 50 minutes."
  },
  {
    "q": "What is the cheapest way to LaGuardia?",
    "a": "$3. Take the subway to Jackson Heights-Roosevelt Av and change to the free Q70 bus, which serves Terminals B and C. The M60 bus from 125th Street in Harlem serves Terminals A, B and C. No subway line goes to LaGuardia."
  },
  {
    "q": "How do I get to Newark Airport from Manhattan?",
    "a": "Take NJ Transit from Penn Station to Newark Airport station, about 30 minutes, then the AirTrain. The $17.25 adult ticket includes the AirTrain, which costs $8.75 without an NJ Transit or Amtrak ticket. You can also take PATH to Newark Penn Station and change to NJ Transit. During AirTrain construction, shuttle buses may replace it, so check the airport advisories and leave extra time."
  },
  {
    "q": "Are the travel times live?",
    "a": "No. They are typical times. The tool adds time for MTA subway alerts and LIRR delay alerts. It does not read bus, NJ Transit or PATH alerts. Leave extra time for a flight."
  },
  {
    "q": "Is NYC Airport free, and who makes it?",
    "a": "Yes, it is free with no sign-up. NYC Airport is part of NYC Now and is made by Drevic, a web studio in Brooklyn. It is not affiliated with the City of New York or the MTA."
  }
];

export const RELATED: Array<{ slug: string; name: string; what: string }> = [
  {
    "slug": "taxi",
    "name": "Taxi Tracker",
    "what": "what a cab or Uber should cost"
  },
  {
    "slug": "subway",
    "name": "NYC Subway",
    "what": "delays and on-time rates by line"
  },
  {
    "slug": "night",
    "name": "Late Night",
    "what": "trains between 10 PM and 5 AM"
  }
];
