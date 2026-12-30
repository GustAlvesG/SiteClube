/** ID do vídeo a partir de qualquer endereço do YouTube (watch, youtu.be, shorts, live, embed); outro site: null. */
export function youtubeId(url: string): string | null {
  return url.match(/^https:\/\/(?:(?:www\.|m\.)?youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})(?![\w-])/)?.[1] ?? null;
}
