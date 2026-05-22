export class Camera {
  constructor() {
    this.overlay = null;
  }

  open(onComplete) {
    this.overlay = document.createElement('div');
    this.overlay.id = 'camera-overlay';
    this.overlay.innerHTML = `
      <div class="camera-ui">
        <h2>Choose Ed's Face</h2>
        <div class="camera-preview-wrap">
          <video id="cam-video" autoplay playsinline></video>
          <canvas id="cam-canvas" width="192" height="192"></canvas>
          <div class="camera-circle-guide"></div>
        </div>
        <div class="camera-buttons">
          <button id="cam-snap">📸 Snap</button>
          <button id="cam-file">📁 Upload</button>
          <button id="cam-cancel">Cancel</button>
        </div>
        <input type="file" id="cam-file-input" accept="image/*" capture="user" style="display:none">
      </div>
    `;
    document.body.appendChild(this.overlay);

    const video = this.overlay.querySelector('#cam-video');
    const canvas = this.overlay.querySelector('#cam-canvas');
    const ctx = canvas.getContext('2d');
    let stream = null;

    const tryCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        video.srcObject = stream;
        video.style.display = 'block';
      } catch (_e) {
        video.style.display = 'none';
      }
    };
    tryCamera();

    const finish = (dataUrl) => {
      if (stream) stream.getTracks().forEach(t => t.stop());
      localStorage.setItem('ed-avatar', dataUrl);
      this.overlay.remove();
      this.overlay = null;
      onComplete(dataUrl);
    };

    const cancel = () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
      this.overlay.remove();
      this.overlay = null;
      onComplete(null);
    };

    this.overlay.querySelector('#cam-snap').addEventListener('click', () => {
      if (!stream) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(96, 96, 96, 0, Math.PI * 2);
      ctx.clip();
      const size = Math.min(video.videoWidth, video.videoHeight);
      const sx = (video.videoWidth - size) / 2;
      const sy = (video.videoHeight - size) / 2;
      ctx.drawImage(video, sx, sy, size, size, 0, 0, 192, 192);
      ctx.restore();
      finish(canvas.toDataURL('image/jpeg', 0.85));
    });

    this.overlay.querySelector('#cam-file').addEventListener('click', () => {
      this.overlay.querySelector('#cam-file-input').click();
    });

    this.overlay.querySelector('#cam-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const img = new Image();
      img.onload = () => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(96, 96, 96, 0, Math.PI * 2);
        ctx.clip();
        const size = Math.min(img.width, img.height);
        const sx = (img.width - size) / 2;
        const sy = (img.height - size) / 2;
        ctx.drawImage(img, sx, sy, size, size, 0, 0, 192, 192);
        ctx.restore();
        finish(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = URL.createObjectURL(file);
    });

    this.overlay.querySelector('#cam-cancel').addEventListener('click', cancel);
  }
}
