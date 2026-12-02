import { TerminalSummary } from '../terminals/terminal.model';

export type { TerminalSummary };

export interface Regional {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
  terminals: TerminalSummary[];
  created_at: string;
  updated_at: string;
}

export interface RegionalDetail extends Regional {
  terminal_count: number;
  user_count: number;
  fleet_count: number;
}

export interface CreateRegional {
  code: string;
  name: string;
  terminals: string[];
  is_active?: boolean;
}

export type UpdateRegional = Partial<CreateRegional>;

export function parseTerminalsText(value: string): string[] {
  return value
    .split(',')
    .map((terminal) => terminal.trim().replace(/\s+/g, ' '))
    .filter((terminal) => terminal !== '');
}

export function formatTerminalsText(terminals: TerminalSummary[] | string[]): string {
  if (terminals.length === 0) {
    return '';
  }

  if (typeof terminals[0] === 'string') {
    return (terminals as string[]).join(', ');
  }

  return (terminals as TerminalSummary[]).map((terminal) => terminal.name).join(', ');
}
