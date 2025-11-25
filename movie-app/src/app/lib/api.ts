export interface Show {
  id: number;
  name: string;
  summary: string;
  image?: {
    medium: string;
    original: string;
  };
  rating: {
    average?: number;
  };
}

export async function getShows(): Promise<Show[]> {
  const response = await fetch('https://api.tvmaze.com/shows');
  if (!response.ok) {
    throw new Error('Failed to fetch shows');
  }
  const data = await response.json();
  return data;
}

export async function searchShows(query: string): Promise<Show[]> {
  const response = await fetch(`https://api.tvmaze.com/search/shows?q=${query}`);
  if (!response.ok) {
    throw new Error('Failed to search shows');
  }
  const data = await response.json();
  return data.map((result: { show: Show }) => result.show);
}

export async function getShowDetails(id: string): Promise<Show> {
  const response = await fetch(`https://api.tvmaze.com/shows/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch show details');
  }
  const data = await response.json();
  return data;
}
