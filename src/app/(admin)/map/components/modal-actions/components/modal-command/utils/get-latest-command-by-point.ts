import { CommandType } from '~/constants/command';
import { CommandStatus } from '~/interfaces/commands';

export function getLatestCommandsByPoint(data: CommandStatus[]): Record<string, CommandStatus[]> {
  const pointGroups: Record<string, Record<string, CommandStatus>> = {};

  // Primeiro passo: processa comandos não-CANCEL
  for (const cmd of data) {
    if (cmd.action === CommandType.CANCEL) continue;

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

  // Segundo passo: processa comandos CANCEL e anexa aos comandos originais
  for (const cmd of data) {
    if (cmd.action !== CommandType.CANCEL) continue;

    const pointKey = String(cmd.tag);
    const macKey = cmd.mac;

    if (pointGroups[pointKey] && pointGroups[pointKey][macKey]) {
      // Anexa o comando CANCEL ao comando original (ou substitui se já houver um mais antigo)
      const existingCancel = pointGroups[pointKey][macKey].cancel_command;
      if (!existingCancel) {
        pointGroups[pointKey][macKey].cancel_command = cmd;
      } else {
        const existingCancelCreated = new Date(existingCancel.created_at).getTime();
        const newCancelCreated = new Date(cmd.created_at).getTime();
        if (newCancelCreated > existingCancelCreated) {
          pointGroups[pointKey][macKey].cancel_command = cmd;
        }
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
