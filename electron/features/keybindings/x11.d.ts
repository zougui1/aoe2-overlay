/** Only the parts used by x11Keys.ts, the package doesn't come with types. */
declare module "x11" {
  type Callback<T> = (error: Error | null | undefined, result: T) => void;

  export type X11Event = { name: string; detail: number };

  export type XInput = {
    AllMasterDevices: number;
    XISelectEvents(
      window: number,
      mask: { deviceId: number; mask: string[] },
    ): void;
  };

  export type X11Client = {
    on(name: "event", listener: (event: X11Event) => void): void;
    on(name: "error", listener: (error: Error) => void): void;
    require(name: "xinput", callback: Callback<XInput>): void;
    GetKeyboardMapping(
      firstKeycode: number,
      count: number,
      callback: Callback<number[][]>,
    ): void;
    QueryPointer(window: number, callback: Callback<{ keyMask: number }>): void;
    terminate(): void;
  };

  export type X11Display = {
    client: X11Client;
    min_keycode: number;
    max_keycode: number;
    screen: { root: number }[];
  };

  export function createClient(
    options: { shm?: boolean; disableBigRequests?: boolean },
    callback: Callback<X11Display>,
  ): X11Client;
}
