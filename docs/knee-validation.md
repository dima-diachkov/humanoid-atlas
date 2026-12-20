# Herbert knee torque check and commercial drive comparison

[Open the local study](http://127.0.0.1:4173/research/knee-drive#validation) · 2026-12-20

## What the hardware shows

Brennand Pierce and Gordon Cheng recorded a real, externally supported single-leg squat on Herbert's right leg. [Their 2015 article](https://doi.org/10.3389/frobt.2015.00014) gives the mass in Table 1, proportions in Figure 2 and synchronized position and torque curves in [Figure 14B, page 18](https://www.frontiersin.org/journals/robotics-and-ai/articles/10.3389/frobt.2015.00014/pdf#page=18). We used the complete central squat to avoid clipped cycles at the plot boundaries. The time series is a digitized estimate of the authors' measurements. No raw sensor logs or independent force measurements were supplied with that figure.

| One right knee, 16 s | Peak magnitude (N·m) | RMS (N·m) | Mean signed error (N·m) | MAE (N·m) | RMSE (N·m) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Digitized experiment | 52.6 | 31.4 | — | — | — |
| [Calculator](knee-torque.md), reconstructed squat | 96.1 | 74.3 | +38.8 | 40.3 | 46.3 |
| Gravity at the recorded angle | 95.8 | 79.7 | +49.3 | 49.3 | 51.3 |

The peak estimate exceeds the digitized peak by 82.5%. At the recorded peak itself (paper time 30.20 s, 90.5°), the dynamic estimate is 88.2 N·m, a difference of +35.5 N·m. The two maximum values occur at different times. The text on page 19 reports 51 N·m while the Figure 14 caption reports over 55 N·m. The calculator peak is about 88% above 51 and 75% above 55. Those comparisons show sensitivity to source choice, not a confidence interval. A 53 N·m catalog peak is too close to resolve from this publication.

## Assumptions and error definitions

- Table 1 gives 35.5 kg. We infer approximate joint spacing from the 825, 439 and 66 mm heights in Figure 2. Thigh and shank are 386 and 373 mm. No added payload. The nominal 100% weight share is an assumption. The authors describe balance support and a forward free leg. The caption and text differ on the support plane.
- Approximate the 18.30–34.30 s window with two equal 5.5 s strokes from 2° to 93° and back, plus a 5 s dwell. These rounded parameters approximate the angle plot. No parameter was fitted to the torque curve. The symmetric time law cannot reproduce the actual asymmetric motion. The first comparison tests the combined timing and load assumptions.
- The second comparison uses the [same solver](../src/data/kneeTorque.ts) in static mode at each measured angle. It avoids estimating acceleration by differentiating a printed curve twice. It still assumes full gravity loading through a vertical hip–ankle line. The error remains large. Neither comparison establishes a causal explanation.
- For each time, error is predicted extension torque minus signed recorded extension torque. Trapezoidal time averages of error, absolute error and squared error give bias, MAE and squared RMSE. RMS uses torque squared over this window only. Peaks are independent maxima of magnitude. No time warping, offsets, gain calibration or amplitude normalization.
- A full validation needs synchronized force and moment under the foot, center of pressure, any support reactions, joint angles, joint torque, segment masses and centers of mass. Repeat with multiple cycles and evaluate a held-out motion before using a correction. The present evidence does not establish accuracy on stairs or other robots.

## Reproduce the digitization

Use the original Frontiers PDF linked above, without a page fragment. The [extractor](../tools/extract-herbert.py) checks SHA-256 before applying fixed page coordinates. With Python, NumPy and pdfplumber installed, run:

```sh
python tools/extract-herbert.py /path/to/herbert.pdf
pnpm exec vitest run src/data/kneeValidation.test.ts
```

The two green and blue paths on page 18 use distinct panel heights. In page points from the top left, x = 71.902…540.786 spans 0…50 s. For green, y = 347.300…283.444 spans 0…100°. For the lower blue curve, y = 482.100 is zero and 63.854 points span 90 N·m. We reverse the publication's torque sign to make extension positive. We average repeated x coordinates and interpolate onto a common 0.05 s grid, rounding to two decimals for reproducibility. The grid frequency and decimal places do not imply sensor bandwidth or accuracy. The [321 derived pairs](../src/data/herbertTrace.ts) are adapted from © 2015 Pierce & Cheng under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original paper is not distributed with the site.

## Commercial output screening

Select the digitized cycle, its reconstruction or the current calculator scenario. No extra transmission is applied. Values below use the digitized cycle. The speed estimate is the largest absolute angle change over 0.2 s divided by that interval, converted to rpm (10.5 rpm). This can miss faster transients. Calculated trajectories use their own sampled angular velocities.

| Joint output | Supply | Peak or max (N·m) | Rated (N·m) | Speed (rpm) | Time above rated |
| --- | --- | ---: | ---: | --- | ---: |
| [CubeMars AK10-9 V3.0 KV60](https://www.cubemars.com/goods.php?id=1143) | 48 V | 53 | 18 | 235 rated | 11.46 s |
| [CubeMars AK80-64 KV80](https://www.cubemars.com/goods.php?id=1143) | 48 V | 120 | 48 | 48 rated | 1.01 s |
| [maxon HEJ 90](https://www.maxongroup.com/en-gb/maxon-launches-high-efficiency-joints-for-mobile-robots-255734) | 30–60 V | 140 | Unknown in release | 124.1 max | Unknown |
| [MAB MA-p-100-30](https://www.mabrobotics.pl/product-page/ma-p-100-30) | 48 V | 150 | 50 | 96 max | 0.88 s |
| [CubeMars AKH70-48 V1.0 KV41](https://img.cubemars.com/products/cubemars-product-parameter/AKH70-48-V1.0-KV41-Product-Specification.pdf) | 48 V | 222 | 74 | 28 rated | 0 s |

The CubeMars series comparison lists AK10-9 in the first product row. HEJ 90 uses the standard maximum and 13 rad/s speed from the release. Custom options are excluded. Time over rated integrates both signed thresholds with linear interpolation through crossings. It is an observed demand duration, not a permitted overload.

The 48 and 50 N·m units clear both scalar torque comparisons on the plot, but the reconstructed 74.3 N·m RMS exceeds both ratings. Even the 74 N·m unit sits close to that reconstructed RMS. For the separate illustrative 60 kg step, 160.7 N·m peak and 101.3 N·m RMS exceed all known rated torques, although the 222 N·m peak exceeds peak demand. None of these comparisons qualifies a drive. Check the joint torque–speed curve, supply and controller limits, actual cooling, permitted overload time, duty cycle, structural loads and installed mass. The calculator's voltage and cooling fields do not rescale manufacturer data.
