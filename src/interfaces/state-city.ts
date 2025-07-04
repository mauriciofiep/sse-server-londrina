export interface State {
  id: number;
  name: string;
  acronym: string;
}

export interface City {
  id: number;
  name: string;
  state_id: number;
}
