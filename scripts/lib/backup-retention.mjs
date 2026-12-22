import { lstatSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const archivePattern = /^diegodev-(\d{4}-\d{2}-\d{2}T\d{2})-(\d{2})-(\d{2})-(\d{3})Z-[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}\.dump\.age$/;
const markerSuffix = '.verified.json';

function archiveDate(name) {
    const match = archivePattern.exec(name);
    if (!match) return null;
    const date = new Date(`${match[1]}:${match[2]}:${match[3]}.${match[4]}Z`);
    return Number.isFinite(date.getTime()) ? date : null;
}

function week(date) {
    const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
    return monday.toISOString().slice(0, 10);
}

// Keep the latest on each of seven successful UTC dates, then the latest
// in four older distinct ISO weeks not already represented by daily copies.
export function retentionPlan(archives) {
    const sorted = [...archives].sort((a, b) => b.date - a.date || b.name.localeCompare(a.name));
    const daily = new Set(), weekly = new Set(), representedWeeks = new Set(), keep = new Set();
    for (const archive of sorted) {
        const day = archive.date.toISOString().slice(0, 10);
        if (daily.size < 7 && !daily.has(day)) {
            daily.add(day); representedWeeks.add(week(archive.date)); keep.add(archive.name);
        }
    }
    for (const archive of sorted) {
        const key = week(archive.date);
        if (weekly.size < 4 && !representedWeeks.has(key) && !weekly.has(key)) {
            weekly.add(key); keep.add(archive.name);
        }
    }
    return { keep: sorted.filter(a => keep.has(a.name)), remove: sorted.filter(a => !keep.has(a.name)) };
}

export function markVerified(directory, name) {
    if (!archiveDate(name)) throw new Error('Invalid managed backup filename');
    const stat = lstatSync(join(directory, name));
    if (!stat.isFile() || !stat.size) throw new Error('Invalid managed backup file');
    writeFileSync(join(directory, name + markerSuffix), JSON.stringify({ archive: name, bytes: stat.size, verifiedAt: new Date().toISOString() }) + '\n', { flag: 'wx' });
}

function managedArchive(directory, name) {
    const date = archiveDate(name);
    if (!date) return null;
    try {
        const markerPath = join(directory, name + markerSuffix);
        const stat = lstatSync(join(directory, name));
        const markerStat = lstatSync(markerPath);
        if (!stat.isFile() || !stat.size || !markerStat.isFile() || markerStat.size > 4096) return null;
        const marker = JSON.parse(readFileSync(markerPath, 'utf8'));
        if (marker.archive !== name || marker.bytes !== stat.size || !Number.isFinite(Date.parse(marker.verifiedAt))) return null;
        return { name, date };
    } catch { return null; }
}

export function managedArchives(directory) {
    return readdirSync(directory, { withFileTypes: true }).filter(entry => entry.isFile()).map(entry => managedArchive(directory, entry.name)).filter(Boolean);
}

export function pruneVerified(directory, freshlyVerified) {
    const archives = managedArchives(directory);
    if (!archives.some(a => a.name === freshlyVerified)) throw new Error('Fresh verified backup missing; retention skipped');
    const { keep, remove } = retentionPlan(archives);
    let removed = 0;
    for (const archive of remove) {
        if (archive.name === freshlyVerified || !managedArchive(directory, archive.name)) continue;
        // Only exact managed regular-file names in the validated backup folder.
        // Never touch manual archives, unknown files, symlinks or subdirectories.
        unlinkSync(join(directory, archive.name));
        unlinkSync(join(directory, archive.name + markerSuffix));
        removed++;
    }
    return { kept: archives.length - removed, removed, plannedKeep: keep.length };
}
