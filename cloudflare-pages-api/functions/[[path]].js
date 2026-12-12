export async function onRequest(context) {
  const incoming = new URL(context.request.url);
  const workerOrigin = context.env.WORKER_ORIGIN;
  if (!workerOrigin) {
    return Response.json(
      { message: "API upstream is not configured" },
      { status: 500 },
    );
  }

  const target = new URL(incoming.pathname + incoming.search, workerOrigin);
  const headers = new Headers(context.request.headers);
  headers.delete("host");

  const init = {
    method: context.request.method,
    headers,
    redirect: "manual",
  };
  if (!["GET", "HEAD"].includes(context.request.method)) {
    init.body = context.request.body;
  }

  const upstream = await fetch(target, init);
  const responseHeaders = new Headers(upstream.headers);
  if (!incoming.pathname.startsWith("/media/")) {
    responseHeaders.set("Cache-Control", "no-store");
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}
