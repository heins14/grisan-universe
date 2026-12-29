export function cameraRelativeMovement(input, cameraYaw) {
  const x = Number.isFinite(input?.x) ? input.x : 0;
  const y = Number.isFinite(input?.y) ? input.y : 0;
  const magnitude = Math.hypot(x, y);
  if (magnitude < 1e-9 || !Number.isFinite(cameraYaw)) return { x: 0, z: 0 };
  const side = -x / magnitude;
  const forward = -y / magnitude;
  const sin = Math.sin(cameraYaw);
  const cos = Math.cos(cameraYaw);
  return {
    x: side * cos + forward * sin,
    z: -side * sin + forward * cos,
  };
}

export function resumeStartedAt(pausedElapsedMs, now) {
  if (![pausedElapsedMs, now].every(Number.isFinite) || pausedElapsedMs < 0) {
    throw new RangeError("Invalid pause timing");
  }
  return Math.floor(now - pausedElapsedMs);
}

/** Derive horizontal movement from the camera's actual view direction, never avatar yaw. */
export function cameraViewYaw(viewDirection) {
  const x = Number.isFinite(viewDirection?.x) ? viewDirection.x : 0;
  const z = Number.isFinite(viewDirection?.z) ? viewDirection.z : 0;
  if (Math.hypot(x, z) < 1e-9) return 0;
  return Math.atan2(x, z);
}

/** Advance a tap-selected destination without overshooting; callers apply world collision rules. */
export function stepTapMovement(current, target, deltaSeconds, speed = 7.2, arrivalRadius = 0.45) {
  if (![current?.x, current?.z, target?.x, target?.z, deltaSeconds, speed, arrivalRadius].every(Number.isFinite) || deltaSeconds < 0 || speed <= 0 || arrivalRadius < 0) {
    return { x: current?.x ?? 0, z: current?.z ?? 0, reached: true };
  }
  const dx = target.x - current.x;
  const dz = target.z - current.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= arrivalRadius) return { x: current.x, z: current.z, reached: true };
  const step = Math.min(distance, speed * Math.min(deltaSeconds, 0.05));
  return { x: current.x + dx / distance * step, z: current.z + dz / distance * step, reached: step >= distance - arrivalRadius };
}

/** Convert a circular touch-stick position into a dead-zoned, magnitude-preserving input vector. */
export function normalizeJoystickInput(x, y, deadZone = 0.14) {
  const inputX = Number.isFinite(x) ? x : 0;
  const inputY = Number.isFinite(y) ? y : 0;
  if (!Number.isFinite(deadZone) || deadZone < 0 || deadZone >= 1) return { x: 0, y: 0 };
  const magnitude = Math.hypot(inputX, inputY);
  if (magnitude <= deadZone) return { x: 0, y: 0 };
  const strength = Math.min(1, (magnitude - deadZone) / (1 - deadZone));
  return { x: inputX / magnitude * strength, y: inputY / magnitude * strength };
}

/** Apply horizontal touch-drag to a camera orbit, with finite-input protection. */
export function stepCameraOrbit(currentYaw, deltaX, sensitivity = 0.008) {
  if (![currentYaw, deltaX, sensitivity].every(Number.isFinite) || sensitivity < 0) return Number.isFinite(currentYaw) ? currentYaw : 0;
  const next = currentYaw + deltaX * sensitivity;
  return Math.atan2(Math.sin(next), Math.cos(next));
}
