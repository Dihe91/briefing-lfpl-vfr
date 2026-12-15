export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/briefing") {
      const ids = url.searchParams.get("ids") || "LFPL,LFPM,LFPB,LFPO,LFPG";
      const metarUrl = `https://aviationweather.gov/api/data/metar?ids=${encodeURIComponent(ids)}&format=json`;
      const tafUrl = `https://aviationweather.gov/api/data/taf?ids=${encodeURIComponent(ids)}&format=json`;
      const wintemUrl =
        "https://api.open-meteo.com/v1/forecast?latitude=48.86&longitude=2.62" +
        "&hourly=wind_speed_10m,wind_direction_10m,temperature_2m,dew_point_2m,cloud_cover_low,cloud_cover," +
        "wind_speed_950hPa,wind_direction_950hPa,temperature_950hPa," +
        "wind_speed_850hPa,wind_direction_850hPa,temperature_850hPa," +
        "wind_speed_700hPa,wind_direction_700hPa,temperature_700hPa,freezing_level_height" +
        "&wind_speed_unit=kn&forecast_days=2";

      const [mRes, tRes, wRes] = await Promise.allSettled([
        fetch(metarUrl, { headers: { "User-Agent": "LFPL-Briefing/1.0" } }),
        fetch(tafUrl, { headers: { "User-Agent": "LFPL-Briefing/1.0" } }),
        fetch(wintemUrl, { headers: { "User-Agent": "LFPL-Briefing/1.0" } })
      ]);

      const metars = (mRes.status === "fulfilled" && mRes.value.ok && mRes.value.status !== 204)
        ? await mRes.value.json()
        : null;
      const tafs = (tRes.status === "fulfilled" && tRes.value.ok && tRes.value.status !== 204)
        ? await tRes.value.json()
        : null;
      const wJson = (wRes.status === "fulfilled" && wRes.value.ok)
        ? await wRes.value.json()
        : null;

      return new Response(JSON.stringify({ metars, tafs, wJson }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }

    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("ASSETS binding manquant", { status: 500 });
  }
};
