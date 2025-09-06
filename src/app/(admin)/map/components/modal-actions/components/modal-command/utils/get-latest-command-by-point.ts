import { CommandStatus } from '~/interfaces/commands';

export function getLatestCommandsByPoint(data: CommandStatus[]): Record<string, CommandStatus[]> {
  const pointGroups: Record<string, Record<string, CommandStatus>> = {};

  // Agrupa por ponto (tag) e depois por MAC, mantendo apenas o comando mais recente para cada MAC
  for (const cmd of data) {
    const pointKey = String(cmd.tag);
    const macKey = cmd.mac;

    if (!pointGroups[pointKey]) {
      pointGroups[pointKey] = {};
    }

    if (!pointGroups[pointKey][macKey]) {
      pointGroups[pointKey][macKey] = cmd;
    } else {
      const currentCreated = new Date(pointGroups[pointKey][macKey].created_at).getTime();
      const newCreated = new Date(cmd.created_at).getTime();

      if (newCreated > currentCreated) {
        pointGroups[pointKey][macKey] = cmd;
      }
    }
  }

  // Converte para o formato final: Record<string, CommandStatus[]>
  const result: Record<string, CommandStatus[]> = {};
  for (const [pointKey, macCommands] of Object.entries(pointGroups)) {
    result[pointKey] = Object.values(macCommands);
  }

  return result;
}
