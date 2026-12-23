export {RoomCoordinator} from './room-coordinator.ts';
import {scheduledRooms} from './room-coordinator.ts';
import {scheduledClocks} from '../lib/game/worldClock.ts';
import {mapFetch} from './maps.ts';
import {websiteFetch} from './website.ts';
import { handleGET, handlePOST } from "../lib/game/server.ts";
import { authenticate, identity } from "./auth.ts";
export default {
  async scheduled(_event:any,env:any,ctx:any){ctx.waitUntil(env.ROOMS?scheduledRooms(env):scheduledClocks(env.DB))},
  async fetch(r: Request, env: any) {
    if(env.WEBSITE_GATE!=="disabled")return websiteFetch(r,env);
    const path = new URL(r.url).pathname;
    if(path.startsWith('/map/'))return await mapFetch(path,'',new URL(r.url).origin)||new Response('Not found',{status:404});
    let response: Response;
    if (path === "/api/auth") response = await authenticate(r, env);
    else if (path === "/api/game") {
      const uid = await identity(r, env.DB);
      if (
        r.method === "POST" &&
        r.headers.get("origin") !== new URL(r.url).origin
      )
        return Response.json({ error: "Origin rejected" }, { status: 403 });
      if (r.method === "POST") {
        const a: any = await r
          .clone()
          .json()
          .catch(() => ({}));
        if (["join", "create"].includes(a.type))
          return Response.json(
            { error: "Use the cabinet access screen." },
            { status: 400 },
          );
      }
      if (
        r.method === "GET" &&
        uid &&
        !new URL(r.url).searchParams.get("room")
      ) {
        const membership = await env.DB.prepare(
          "SELECT room_id FROM memberships WHERE user_id=? LIMIT 1",
        )
          .bind(uid)
          .first();
        if (!membership)
          return Response.json(
            { error: "No cabinet assigned." },
            { status: 403 },
          );
        const u = new URL(r.url);
        u.searchParams.set("room", membership.room_id);
        r = new Request(u, r);
      }
      response =
        r.method === "GET"
          ? await handleGET(r, env.DB, uid)
          : r.method === "POST"
            ? await handlePOST(r, env.DB, uid)
            : new Response("Method not allowed", { status: 405 });
    } else if (path.startsWith("/api/"))
      response = new Response("Not found", { status: 404 });
    else response = await env.ASSETS.fetch(r);
    const headers = new Headers(response.headers);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "same-origin");
    headers.set("X-Frame-Options", "DENY");
    headers.set(
      "Permissions-Policy",
      "camera=(self), microphone=(self), geolocation=()",
    );
    return new Response(response.body, { status: response.status, headers });
  },
};
