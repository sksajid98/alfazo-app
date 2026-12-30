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
                        return "ok|" + it.projectItem.getMediaPath() + "|" + it.inPoint.seconds + "|" + it.outPoint.seconds + "|" + it.start.seconds + "|" + cf_trackIndexOf(seq, it);
                    }
                }
            }
            if (app.getCurrentProjectViewSelection) {
                var ps = app.getCurrentProjectViewSelection();
                if (ps && ps.length && ps[0].getMediaPath) { return "ok|" + ps[0].getMediaPath() + "|||0|-1"; }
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

// paths: "|"-joined absolute paths. makeSeq: "1" to make a sequence per MP4. placeAt: "seconds|track" to drop the first file on the timeline.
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
            if (placeAt && app.project.activeSequence) {
                var p = placeAt.split("|"), seq = app.project.activeSequence, t = parseInt(p[1], 10) + 1;
                var first = cf_findItem(bin, list[0].replace(/^.*[\\\/]/, ""));
                if (first && t >= 0 && t < seq.videoTracks.numTracks) { seq.videoTracks[t].overwriteClip(first, parseFloat(p[0])); }
                else if (first) { return "ok|" + list.length + "|" + made + "|No free video track above the clip: add one and drag the captions from the bin."; }
            }
            return "ok|" + list.length + "|" + made + "|";
        }
        app.beginUndoGroup("Alfazo import");
        var folder = app.project.items.addFolder(binName), n = 0;
        for (var k = 0; k < list.length; k++) {
            if (/\.(srt|vtt|txt|md|docx|xml)$/i.test(list[k])) { continue; }
            var io = new ImportOptions(new File(list[k]));
            var footage = app.project.importFile(io); footage.parentFolder = folder; n++;
            if (placeAt && k === 0 && app.project.activeItem instanceof CompItem) {
                var layer = app.project.activeItem.layers.add(footage); layer.startTime = parseFloat(placeAt.split("|")[0]);
            }
        }
        app.endUndoGroup();
        return "ok|" + n + "|0|";
    } catch (e) { return "err|" + e.toString(); }
}
