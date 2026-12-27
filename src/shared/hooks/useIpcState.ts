import { useEffect, useState } from "react";

/**
 * Mirrors a value of the main process: reads it once, then follows its changes.
 * The initial value is used until the main process answers.
 */
export function useIpcState<Value>(
  getChannel: string,
  changedChannel: string,
  initialValue: Value,
): Value {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    const unsubscribe = window.ipcRenderer.on(
      changedChannel,
      (_event, changed: Value) => setValue(changed),
    );

    window.ipcRenderer.invoke(getChannel).then(setValue);

    return unsubscribe;
  }, [getChannel, changedChannel]);

  return value;
}
