(() => {
  // the worker carries this script's ?v=, so a new player never talks to an old cached worker (it would never say `done`)
  const script = new URL(document.currentScript.src);
  const workerUrl = new URL('dialogue-worker.js' + script.search, script);

  function createPlayer({
    context, destination, volume = 1, sampleRate = 32000, readAloud = false, onError = console.warn, onState
  }) {
    let worker, request = 0, nextChunk = 0, closed = false, speaking = false, rendered = false;
    const playing = new Set();
    // onState(true) when a line starts, onState(false) when its last chunk has played or it was stopped
    function state(on) {
      if (on === speaking) return;
      speaking = on;
      onState?.(on);
    }
    function settle() {
      if (rendered && !playing.size) state(false);
    }

    function clearPlayback() {
      for (const source of playing) {
        source.stop();
        source.disconnect();
      }
      playing.clear();
      nextChunk = 0;
    }

    function cancel() {
      request++;
      worker?.postMessage({ id: request });
      clearPlayback();
    }

    function stop() {
      cancel();
      state(false);
    }

    function receive({ data }) {
      if (data.id !== request) return;
      if (data.error) {
        clearPlayback();
        state(false);
        onError(data.error);
        return;
      }
      if (data.done) {
        rendered = true;
        settle();
        return;
      }
      const buffer = context.createBuffer(1, data.audio.length, sampleRate);
      buffer.copyToChannel(data.audio, 0);
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(gain);
      source.onended = () => {
        if (playing.delete(source)) source.disconnect();
        settle();
      };
      const at = Math.max(nextChunk, context.currentTime + (nextChunk ? 0.01 : 0.12));
      source.start(at);
      playing.add(source);
      nextChunk = at + buffer.duration;
    }

    function speak(text, cast, { shout = null } = {}) {
      if (closed) return;
      cancel();
      rendered = false;
      if (!text || !globalThis.Worker) return state(false);
      state(true);
      try {
        if (!worker) {
          const current = new Worker(workerUrl, { type: 'module' });
          current.onmessage = receive;
          current.onerror = event => {
            if (worker !== current) return;
            current.terminate();
            worker = null;
            clearPlayback();
            state(false);
            onError(event.message || 'Unable to load the dialogue worker');
          };
          worker = current;
        }
        worker.postMessage({ id: request, text, cast, shout, sampleRate, readAloud });
      } catch (error) {
        onError(error);
      }
    }

    const gain = context.createGain();
    gain.gain.value = volume;
    gain.connect(destination);

    return {
      speak,
      stop,
      get speaking() { return speaking; },
      close() {
        if (closed) return;
        stop();
        closed = true;
        worker?.terminate();
        worker = null;
        gain.disconnect();
      }
    };
  }

  globalThis.GameSoundDialogue = { createPlayer };
})();
