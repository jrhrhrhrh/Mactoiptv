const axios = require('axios');

exports.handler = async (event, context) => {
    const portal_url = "http://tatatv.cc/stalker_portal/server/load.php";
    const mac = "00:1A:79:00:7C:F3";
    const device_id = "5C2B0A80C9636B19042E07F097DCC0C7E5BB4B9EDDA00EF30AA6FA74459E2452";
    const serial = "a4ca9bb61ab0826fd273b41c5c7f3dec";

    const commonHeaders = {
        "User-Agent": "Mozilla/5.0 (QtEmbedded; U; Linux; C) AppleWebKit/533.3 (KHTML, like Gecko) MAG200 stbapp ver: 2 rev: 250 Safari/533.3",
        "Cookie": `mac=${mac}; stb_lang=en; timezone=GMT`,
        "X-User-Agent": "Model: MAG250; Link: Ethernet",
        "X-STB-Device-ID": device_id,
        "X-STB-Device-ID2": device_id,
        "X-STB-Serial": serial
    };

    try {
        // 1. Handshake to get Token
        const handshake = await axios.get(`${portal_url}?type=stb&action=handshake`, { headers: commonHeaders });
        const token = handshake.data.js.token;

        // 2. Fetch Channels
        const response = await axios.get(`${portal_url}?type=itv&action=get_all_channels`, {
            headers: { ...commonHeaders, "Authorization": `Bearer ${token}` }
        });

        let m3u = "#EXTM3U\n";
        const channels = response.data.js.data || [];

        channels.forEach(ch => {
            const streamUrl = ch.cmd.replace("ffrt ", "");
            m3u += `#EXTINF:-1 tvg-id="${ch.id}" tvg-name="${ch.name}",${ch.name}\n`;
            m3u += `${streamUrl}${streamUrl.includes('?') ? '&' : '?'}token=${token}\n`;
        });

        return {
            statusCode: 200,
            headers: {
                "Content-Type": "audio/x-mpegurl",
                "Content-Disposition": "attachment; filename=playlist.m3u",
                "Access-Control-Allow-Origin": "*"
            },
            body: m3u
        };

    } catch (error) {
        return { statusCode: 500, body: "Error connecting to Stalker Portal" };
    }
};
