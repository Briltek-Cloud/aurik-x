// Event bus: things announce what happened; sound, HUD, coach and scoring listen on their own.
// A broken listener is logged and skipped, so one bug can't stop the game.
export type Handler = (payload?: any) => void;
export class Bus {
  private map = new Map<string, Set<Handler>>();
  on(type: string, h: Handler) { if (!this.map.has(type)) this.map.set(type, new Set()); this.map.get(type)!.add(h); return () => this.map.get(type)?.delete(h); }
  emit(type: string, payload?: any) {
    for (const h of this.map.get(type) ?? []) { try { h(payload); } catch (e) { console.error(`[aurikx] listener for "${type}" failed`, e); } }
    for (const h of this.map.get('*') ?? []) { try { h({ type, payload }); } catch (e) { console.error(e); } }
  }
}
export const bus = new Bus();
