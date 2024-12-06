interface RouteDefinition {
  path: string;
  label: string;
  parent?: string; // se você quiser criar uma hierarquia
}