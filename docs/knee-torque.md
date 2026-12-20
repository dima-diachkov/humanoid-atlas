# Knee torque calculator

[Local production preview](http://127.0.0.1:4173/research/knee-drive#calculator) · Reviewed 2026-12-20

## Scope

Estimate the extension torque at one knee during a supported vertical motion. This is a reduced model for exploring geometry and timing. It does not compute a full stride, foot impact, collision, stability, individual segment inertia or a motor's load rating. All defaults are illustrative. No knee installation of the WOLF drive is assumed.

Use the total robot mass including structure, batteries and installed actuators. Add external payload once. The model lumps both at the hip. The mass carried by the selected leg is their sum multiplied by the constant support fraction. In a symmetric squat use 50% per knee. For an ideal single-support phase use 100%. The other leg and any external supports carry the remainder. For a different actuator or frame mass, change the total mass correspondingly.

The hip stays directly above a planted ankle. External horizontal forces and ankle moments are zero. The two rigid links are massless. Step up and step down describe the supported lift or lowering phase only. Their angle range determines the vertical travel. Neither models swing, weight transfer or a stair collision.

## Equations

Let a and b denote thigh and shank length in metres and q denote knee flexion in radians from straight. The hip height h and perpendicular arm r follow from the link triangle. Primes denote derivatives with respect to q.

```text
h² = a² + b² + 2ab cos(q)
r  = ab sin(q) / h = −h′
h″ = −(ab cos(q) + r²) / h
vertical acceleration = h″ q̇² − r q̈
F = supported mass × (9.80665 + vertical acceleration)
extension torque τ = F r
mechanical output power P = −τ q̇
```

The arm corresponds to the [Jacobian transpose rule](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-2-statics-of-open-chains/). The gravity curve uses zero acceleration at the same angles. Zero torque at full extension does not imply zero compression or protection against buckling. A negative required support force would require a foot that pulls on the floor, so the calculator suppresses that case. The calculator also rejects inputs that put the knee below the ankle ground plane.

Each stroke uses the [fifth-order time law](https://modernrobotics.northwestern.edu/nu-gm-book-resource/9-1-and-9-2-point-to-point-trajectories-part-2-of-2/) s(u) = 10u³ − 15u⁴ + 6u⁵. Normalize time by the stroke duration and interpolate from the start to the end bend with s. Velocity and acceleration vanish at each end. Use **Set peak speed** to enter a target in degrees per second, or specify the duration of one stroke. Stroke time is 1.875 × angular travel / desired peak angular speed using consistent angular units. A squat includes lowering, an optional bottom dwell and an equal-duration ascent.

The [solver](../src/data/kneeTorque.ts) samples each moving stroke in 1,000 intervals and uses two endpoint samples per static interval. It integrates torque squared and positive and negative mechanical power separately with the trapezoidal rule. RMS is the square root of the time-weighted mean square over the selected window only. Peaks are sampled. The time slider interpolates samples for display. CSV includes units and actual timestamps, which may be uneven across a pause. A static hold requires torque even though the mechanical work is zero.

## Reference cases

60 kg robot, no additional payload and two 400 mm links. All torques are per knee.

| Motion | Support | Flexion | Timing | Peak (N·m) | RMS (N·m) | Work delivered / absorbed (J) |
| --- | ---: | --- | --- | ---: | ---: | ---: |
| Hold | 50% | 45° | 2 s | 45.03 | 45.03 | 0 / 0 |
| Squat | 50% | 10° → 90° → 10° | 1.2 s each way, 0.3 s pause | 93.35 | 62.03 | 68.04 / 68.04 |
| Step up | 100% | 75° → 10° | 1 s | 160.70 | 101.33 | 95.48 / 0 |
| Step down | 100% | 10° → 75° | 1 s | 160.70 | 101.33 | 0 / 95.48 |

The step trajectories reverse each other in time. Their speeds have opposite signs at corresponding poses, but acceleration and torque are unchanged. The two directions have different power requirements. A 90° static bend under the same two-leg assumptions has r = 0.4/√2 m and τ = 83.21 N·m. The [checks](../src/data/kneeTorque.test.ts) compare against this hand calculation, independent finite differences of hip height, potential energy change, mass scaling, pause weighting, input limits and CSV output.

## Hardware comparison

[Herbert single-leg squat](knee-validation.md) compares one published angle and torque cycle with the unmodified model. On this trial the predicted peak is about 83% above the digitized peak. No global correction is applied. Use [Robot test & drives](http://127.0.0.1:4173/research/knee-drive#validation) to compare the recording, reconstruction or your active scenario with five commercial joint outputs.

## Drive comparison

Example ideal rotary ratios divide torque and multiply speed. The default custom ratio is the [WOLF CAD result](wolf-actuator.md#why-315-and-34-differ). A constant perpendicular linear arm converts joint torque to force and angular velocity to rod velocity. A real linkage requires a pose-dependent arm. Maximum speed and peak torque are independent extrema and must be checked along the complete operating curve.

The assumed overall motoring efficiency converts positive mechanical work to a motion-only supply estimate. The peak power divided by efficiency and bus voltage gives an approximate positive DC bus current. Motor phase current, static holding losses, idle power, regeneration, electrical limits and thermal derating require more evidence. Cooling is a recorded scenario assumption only. [RMS motor sizing](https://blog.orientalmotor.com/motor-sizing-basics-part-3-acceleration-torque-and-rms-torque) requires the full duty cycle and matched motor ratings. No product pass/fail or safety factor follows from these examples.
