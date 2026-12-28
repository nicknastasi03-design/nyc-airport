// Search and social metadata, and the questions shown at the bottom of the page.
export const SITE = {
  slug: "airport",
  name: "NYC Airport",
  url: "https://nycnow.app/airport",
  title: "Fastest Way to JFK, LaGuardia & Newark Now | NYC Now",
  description: "Compare train and bus routes from Manhattan or Brooklyn to JFK, LaGuardia and Newark, with travel times and current subway and LIRR alerts.",
  tagline: "Compares public transit routes from New York City to JFK, LaGuardia and Newark.",
};

export const FAQ: Array<{ q: string; a: string }> = [
  {
    "q": "What is the fastest way to JFK by train?",
    "a": "Usually the LIRR to Jamaica and then the AirTrain. From Manhattan you can board at Penn Station or Grand Central, and from Brooklyn at Atlantic Terminal. The subway costs less: take the E to Sutphin Blvd or the A to Howard Beach, then the AirTrain."
  },
  {
    "q": "Is there a subway to LaGuardia?",
    "a": "No subway line goes to LaGuardia. Take the E, F, M, R or 7 to Jackson Heights and change to the free Q70 bus. From Upper Manhattan, the M60 bus goes there from 125th Street."
  },
  {
    "q": "How do I get to Newark Airport from Manhattan?",
    "a": "Take NJ Transit from Penn Station to the Newark Airport station, then the AirTrain to your terminal. The PATH train from the World Trade Center to Newark Penn Station plus a bus costs less and takes longer."
  },
  {
    "q": "Are the travel times live?",
    "a": "The times are typical ones, raised when there is an alert on that route. The subway and LIRR alerts come straight from the MTA. Leave extra time for a flight."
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
