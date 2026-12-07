export type RouteLeg = {
  mode: string;
  instruction: string;
  departure: string;
  arrival: string;
  line: string;
};

export interface BestRouteData {
  duration: number;
  arrival: string;
  legs: RouteLeg[];
  fare?: number;
}

export interface Place {
  placeName: string;
  naptanOrAtco: string;
}
