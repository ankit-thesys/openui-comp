/**
 * Decode complete lines across network chunks. SSE needs empty lines as event
 * boundaries, while line-oriented adapters expect only non-blank records.
 * @internal
 */
export async function* sseLineIterator(
  response: Response,
  { keepEmpty = false } = {},
): AsyncGenerator<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";
  let afterCR = false;
  let finished = false;
  try {
    while (!finished) {
      const { done, value } = await reader.read();
      finished = done;
      let chunk = decoder.decode(value, { stream: !done });
      if (!chunk) continue;
      // A CRLF pair can straddle two reads. A bare CR is also a line ending.
      if (afterCR && chunk.startsWith("\n")) chunk = chunk.slice(1);
      afterCR = chunk.endsWith("\r");
      const lines = chunk.split(/\r\n|\r|\n/);
      lines[0] = buffer + lines[0];
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (keepEmpty || line.trim()) yield line;
      }
    }
    if (buffer.trim()) yield buffer;
  } finally {
    if (!finished) void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
