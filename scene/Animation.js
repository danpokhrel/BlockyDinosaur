class Animation {
    constructor(data, secondary) {
        this.data = data;
        this.secondary = secondary;

        this.isPlaying = false;
        this.isJumping = false;

        this.curTime = 0;
        this.savedTime = 0;
        this.frameLength = data.frameLength;
        this.frameCount = data.frameCount;
        this.duration = data.frameLength * data.frameCount;

        this.curFrame = 0;
        this.savedFrame = 0;

        this.rot1 = 0;
        this.rot2 = 0;
    }

    tick(deltaTime) {
        if (!this.isPlaying) return;

        let d = this.data;
        if (this.isJumping) d = this.secondary;
        const tracks = d.tracks;
        const frameLength = d.frameLength;
        const frameCount = d.frameCount;
        const duration = d.frameLength * d.frameCount;

        this.curTime += deltaTime;
        this.curFrame = Math.floor((this.curTime / duration) * frameCount);
        if (this.curFrame >= frameCount - 1) {
            this.curTime = 0;
            this.curFrame = 0;
            if (this.isJumping) {
                this.isJumping = false;
                this.curTime = this.savedTime;
                this.curFrame = this.savedFrame;
            }
        }

        const frameTime = (this.curTime - (this.curFrame * frameLength));
        const x = frameTime / frameLength;

        for (const track of tracks) {
            const obj = track.obj;
            const prevMat = track.frames[this.curFrame];
            const nextMat = track.frames[this.curFrame + 1];

            let a = new Matrix4(prevMat);
            let b = new Matrix4(nextMat);
            matLerp(a, b, x);

            obj.localTransform.set(a);
        }


        Neck.localTransform.rotate(this.rot1, 0, 1, 0);
        Head.localTransform.rotate(this.rot2, 1, 0, 0);
    }

    playB() {
        if (this.isJumping) return;
        this.isJumping = true;
        this.savedTime = this.curTime;
        this.savedFrame = this.curFrame;
        this.curTime = 0;
        this.curFrame = 0;
    }
}

/**
 * @param {Matrix4} a 
 * @param {Matrix4} b 
 */
function matLerp(a, b, t) {
    for (let i = 0; i < a.elements.length; i++) {
        a.elements[i] *= (1 - t);
        b.elements[i] *= (t);
        a.elements[i] += b.elements[i];
    }
}