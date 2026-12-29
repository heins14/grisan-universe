export type CameraRelativeInput = { x: number; y: number };
export function cameraRelativeMovement(input: CameraRelativeInput, cameraYaw: number): { x: number; z: number };
export function resumeStartedAt(pausedElapsedMs: number, now: number): number;
export function cameraViewYaw(viewDirection: {x:number;z:number}): number;

export function stepTapMovement(current: {x:number;z:number}, target: {x:number;z:number}, deltaSeconds: number, speed?: number, arrivalRadius?: number): {x:number;z:number;reached:boolean};

export function normalizeJoystickInput(x: number, y: number, deadZone?: number): {x:number;y:number};

export function stepCameraOrbit(currentYaw: number, deltaX: number, sensitivity?: number): number;
