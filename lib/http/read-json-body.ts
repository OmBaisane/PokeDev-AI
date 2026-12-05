export type JsonBodyResult =
  | {
      success: true;
      data: unknown;
    }
  | {
      success: false;
      status: 400 | 413;
      message: string;
    };

/**
 * Reads and parses a JSON request body while enforcing a byte limit.
 * The limit is applied while streaming, so oversized bodies are never
 * fully buffered in memory.
 */
export async function readJsonBody(
  request: Request,
  maxBytes: number,
): Promise<JsonBodyResult> {
  const contentLength = request.headers.get("content-length");

  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength.trim())) {
      return {
        success: false,
        status: 400,
        message: "Invalid Content-Length header.",
      };
    }

    const declaredLength = Number(contentLength);

    if (!Number.isSafeInteger(declaredLength)) {
      return {
        success: false,
        status: 400,
        message: "Invalid Content-Length header.",
      };
    }

    if (declaredLength > maxBytes) {
      return {
        success: false,
        status: 413,
        message: "Request body is too large.",
      };
    }
  }

  const reader = request.body?.getReader();

  if (!reader) {
    return {
      success: false,
      status: 400,
      message: "Request body is required.",
    };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => undefined);

        return {
          success: false,
          status: 413,
          message: "Request body is too large.",
        };
      }

      chunks.push(value);
    }
  } catch {
    return {
      success: false,
      status: 400,
      message: "Unable to read request body.",
    };
  } finally {
    reader.releaseLock();
  }

  const bodyBytes = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    bodyBytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let rawBody: string;

  try {
    rawBody = new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes);
  } catch {
    return {
      success: false,
      status: 400,
      message: "Invalid request body encoding.",
    };
  }

  try {
    return {
      success: true,
      data: JSON.parse(rawBody) as unknown,
    };
  } catch {
    return {
      success: false,
      status: 400,
      message: "Invalid JSON request body.",
    };
  }
}
