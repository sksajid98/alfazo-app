// Alfazo ExtendScript host (Premiere Pro + After Effects). ES3: no JSON object, so results are "a|b|c" strings.
function cf_host() { return BridgeTalk.appName; }   // "premierepro" or "aftereffects"

function cf_selected() {
    try {
        if (BridgeTalk.appName === "premierepro") {
            var seq = app.project.activeSequence;
            if (seq) {
                var sel = seq.getSelection();
                for (var i = 0; i < sel.length; i++) {
                    var it = sel[i];
                    if (it.projectItem && it.mediaType === "Video") {
                        if (!it.projectItem.getMediaPath()) { return "none|This clip has no video file of its own (a nested sequence or a title). Press Use whole sequence instead."; }
                        return "ok|" + it.projectItem.getMediaPath() + "|" + it.inPoint.seconds + "|" + it.outPoint.seconds + "|" + it.start.seconds + "|" + cf_trackIndexOf(seq, it);
                    }
                }
            }
            if (app.getCurrentProjectViewSelection) {
                var ps = app.getCurrentProjectViewSelection();
                if (ps && ps.length && ps[0].getMediaPath && ps[0].getMediaPath()) { return "ok|" + ps[0].getMediaPath() + "|||0|-1"; }
            }
            return "none|Select a clip on the timeline or in the Project panel.";
        }
        var comp = app.project.activeItem;
        if (comp && comp.selectedLayers && comp.selectedLayers.length && comp.selectedLayers[0].source && comp.selectedLayers[0].source.file) {
            var L = comp.selectedLayers[0];
            // layer in/out are comp times; the panel needs times inside the source file, like Premiere gives
            var k = 100 / (L.stretch || 100);
            return "ok|" + L.source.file.fsName + "|" + (L.inPoint - L.startTime) * k + "|" + (L.outPoint - L.startTime) * k + "|" + L.inPoint + "|-1";
        }
        var pi = app.project.selection;
        if (pi && pi.length && pi[0].file) { return "ok|" + pi[0].file.fsName + "|||0|-1"; }
        return "none|Select a layer in a comp or a footage item in the Project panel.";
    } catch (e) { return "err|" + e.toString(); }
}

// The open sequence or composition: "ok|name|id|length|from|to". From and to are its In and Out points (After Effects: the work area).
function cf_sequence() {
    try {
        if (BridgeTalk.appName === "premierepro") {
            var seq = app.project.activeSequence;
            if (!seq) { return "none|Open a sequence in the timeline first."; }
            var len = parseFloat(seq.end) / 254016000000, a = parseFloat(seq.getInPoint()), b = parseFloat(seq.getOutPoint());
            if (!(len > 0)) { return "none|This sequence is empty."; }
            if (!(a >= 0)) { a = 0; }
            if (!(b > a) || b > len) { b = len; }
            return "ok|" + cf_plain(seq.name) + "|" + seq.sequenceID + "|" + len + "|" + a + "|" + b;
        }
        var c = app.project.activeItem;
        if (!(c && c instanceof CompItem)) { return "none|Open a composition first, or select one in the Project panel."; }
        return "ok|" + cf_plain(c.name) + "|" + c.id + "|" + c.duration + "|" + c.workAreaStart + "|" + (c.workAreaStart + c.workAreaDuration);
    } catch (e) { return "err|" + e.toString(); }
}
function cf_plain(s) { return String(s).replace(/\|/g, "/"); }
// The sequence or composition with this id and name, or null.
function cf_findSequence(id, name) {
    var i, s;
    if (BridgeTalk.appName === "premierepro") {
        for (i = 0; i < app.project.sequences.numSequences; i++) { s = app.project.sequences[i]; if (s.sequenceID === id) { return s; } }
        return null;
    }
    for (i = 1; i <= app.project.numItems; i++) { s = app.project.item(i); if (s instanceof CompItem && String(s.id) === String(id) && cf_plain(s.name) === name) { return s; } }
    return null;
}
function cf_preset() {
    var dirs = [app.path + "/MediaIO", app.path + "/Contents/MediaIO", app.path + "/../MediaIO"], names = ["00 - Match Source - High bitrate", "Match Source - High bitrate", "01 - Match Source - Medium bitrate", "Match Source - Medium bitrate", "High Quality 1080p HD"];
    for (var n = 0; n < names.length; n++) { for (var d = 0; d < dirs.length; d++) { var f = new File(dirs[d] + "/systempresets/4E49434B_48323634/" + names[n] + ".epr"); if (f.exists) { return f.fsName; } } }
    return "";
}
// Makes a video file of the sequence or composition, so that Alfazo can listen to it. The project itself stays as it is.
// used: "1" for only the part between In and Out. The program does not react while it works.
function cf_render(id, name, path, used) {
    var s, off = [], i, item = null, bad = "";
    try {
        s = cf_findSequence(id, name);
        if (!s) { return "err|" + name + " is not in the open project any more. Choose it again."; }
        if (BridgeTalk.appName === "premierepro") {
            var preset = cf_preset();
            if (!preset) { return "err|Premiere's H.264 preset was not found."; }
            var r = s.exportAsMediaDirect(path, preset, used === "1" ? 1 : 0);
            return new File(path).exists ? "ok|" + path : "err|Premiere could not export the sequence. " + (r || "");
        }
        var rq = app.project.renderQueue, k, t;
        for (i = 1; i <= rq.numItems; i++) { if (rq.item(i).status === RQItemStatus.QUEUED) { off.push(rq.item(i)); rq.item(i).render = false; } }
        try {
            item = rq.items.add(s);
            item.timeSpanStart = used === "1" ? s.workAreaStart : 0;
            item.timeSpanDuration = used === "1" ? s.workAreaDuration : s.duration;
            var om = item.outputModule(1), pick = "";
            for (k = 0; k < om.templates.length; k++) { t = om.templates[k]; if (/^H\.?264/i.test(t) && (!pick || /15 Mbps/.test(t))) { pick = t; } }
            if (pick) { om.applyTemplate(pick); }
            om.file = new File(pick ? path : path.replace(/\.mp4$/i, ".mov"));
            rq.render();
            path = item.outputModule(1).file.fsName;
        } catch (x) { bad = x.toString(); }
        try { if (item) { item.remove(); } } catch (y) {}
        for (i = 0; i < off.length; i++) { off[i].render = true; }
        return !bad && new File(path).exists ? "ok|" + path : "err|After Effects could not render the composition. " + bad;
    } catch (e) { return "err|" + e.toString(); }
}
// The lowest video track from "from" up that is empty between a and b seconds; adds a track when all are in use. -1 when there is none.
function cf_freeTrack(seq, from, a, b) {
    for (var pass = 0; pass < 2; pass++) {
        for (var t = Math.max(0, from); t < seq.videoTracks.numTracks; t++) {
            var free = true, cl = seq.videoTracks[t].clips;
            for (var c = 0; c < cl.numItems; c++) { if (cl[c].start.seconds < b - 0.001 && cl[c].end.seconds > a + 0.001) { free = false; break; } }
            if (free) { return t; }
        }
        if (pass === 0) { try { app.enableQE(); if (app.project.activeSequence.sequenceID !== seq.sequenceID) { return -1; } qe.project.getActiveSequence().addTracks(1, seq.videoTracks.numTracks, 0); } catch (e) { return -1; } }
    }
    return -1;
}

function cf_trackIndexOf(seq, item) {
    for (var t = 0; t < seq.videoTracks.numTracks; t++) {
        var tr = seq.videoTracks[t];
        for (var c = 0; c < tr.clips.numItems; c++) { if (tr.clips[c].nodeId === item.nodeId) { return t; } }
    }
    return -1;
}

function cf_findItem(bin, name) {
    for (var i = 0; i < bin.children.numItems; i++) { if (bin.children[i].name === name) { return bin.children[i]; } }
    return null;
}

// paths: "|"-joined absolute paths. makeSeq: "1" to make a sequence per MP4. placeAt: "seconds|track" to put the first file on the timeline,
// or "seconds|-2|id|name" to put it on top in that sequence or composition.
function cf_import(paths, binName, makeSeq, placeAt) {
    try {
        var list = paths.split("|");
        if (BridgeTalk.appName === "premierepro") {
            var bin = app.project.rootItem.createBin(binName);
            app.project.importFiles(list, true, bin, false);
            var made = 0;
            if (makeSeq === "1") {
                for (var i = 0; i < list.length; i++) {
                    if (/\.mp4$/i.test(list[i])) {
                        var nm = list[i].replace(/^.*[\\\/]/, "");
                        var item = cf_findItem(bin, nm);
                        if (item) { app.project.createNewSequenceFromClips(nm.replace(/\.mp4$/i, ""), [item], bin); made++; }
                    }
                }
            }
            var p = placeAt ? placeAt.split("|") : null, seq = p ? (p[2] ? cf_findSequence(p[2], p[3]) : app.project.activeSequence) : null;
            if (p && p[2] && !seq) { return "ok|" + list.length + "|" + made + "|The sequence " + p[3] + " is not in this project: drag the captions from the bin."; }
            if (seq) {
                var t = parseInt(p[1], 10) + 1, at = parseFloat(p[0]);
                var first = cf_findItem(bin, list[0].replace(/^.*[\\\/]/, ""));
                if (first) {
                    var dur = 0; try { dur = first.getOutPoint().seconds - first.getInPoint().seconds; } catch (e1) {}
                    if (p[2]) { for (t = seq.videoTracks.numTracks; t > 0 && !seq.videoTracks[t - 1].clips.numItems; t--) {} }      // above everything
                    if (p[2] || t > 0) { t = cf_freeTrack(seq, t, at, at + (dur > 0 ? dur : 1e6)); }
                    if (t >= 0) { seq.videoTracks[t].overwriteClip(first, at); }
                    else { return "ok|" + list.length + "|" + made + "|No free video track above the clip: add one and drag the captions from the bin."; }
                }
            }
            return "ok|" + list.length + "|" + made + "|";
        }
        app.beginUndoGroup("Alfazo import");
        var pl = placeAt ? placeAt.split("|") : null, target = pl ? (pl[2] ? cf_findSequence(pl[2], pl[3]) : app.project.activeItem) : null;
        var folder = app.project.items.addFolder(binName), n = 0;
        for (var k = 0; k < list.length; k++) {
            if (/\.(srt|vtt|txt|md|docx|xml)$/i.test(list[k])) { continue; }
            var io = new ImportOptions(new File(list[k]));
            var footage = app.project.importFile(io); footage.parentFolder = folder; n++;
            if (k === 0 && target instanceof CompItem) {
                var layer = target.layers.add(footage); layer.startTime = parseFloat(pl[0]);
            }
        }
        app.endUndoGroup();
        return "ok|" + n + "|0|" + (pl && pl[2] && !target ? "The composition " + pl[3] + " is not in this project: drag the captions from the folder." : "");
    } catch (e) { return "err|" + e.toString(); }
}
