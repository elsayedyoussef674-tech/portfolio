# Temporary security exception: Pillow

**Status:** Temporary, narrowly scoped CI exception  
**Reviewed:** 2026-12-31  
**Review by:** 2027-01-31

## Advisory

The dependency audit currently reports `CVE-2026-137940` / `GHSA-rr9w-vmjp-9cg9`
for the pinned `pillow==13.0.0` dependency. At the time of this review, the
upstream fix had been merged but a patched Pillow release was not yet available.

The advisory concerns integer division or modulo by `-1` in Pillow's
`ImageMath` mode-I path when processing a crafted image containing the minimum
32-bit integer value. The problematic operation must be reached by application
code; merely decoding an image with Pillow does not by itself demonstrate this
specific code path.

## Project review and safeguards

The backend currently uses Pillow for Django image-field validation and image
uploads. A repository scan found no references to `ImageMath`, `lambda_eval`,
`unsafe_eval`, or `_imagingmath` in backend Python files.

CI applies the exception only when all of the following are true:

- The package is exactly `pillow==13.0.0`.
- The only reported vulnerability is `CVE-2026-137940`.
- The advisory aliases include `GHSA-rr9w-vmjp-9cg9`.

Any additional vulnerability, a different Pillow version, or a mismatched
advisory causes the audit to fail. A separate CI guard fails if backend Python
code introduces a reference to the affected ImageMath path. Unit tests verify
the exception boundaries.

**This exception does not mean Pillow 13.0.0 is patched and does not eliminate
the underlying dependency risk.** It is a temporary CI policy decision based
on the current application's reviewed usage.

## Removal criteria

Remove the exception and its policy tests as soon as a Pillow release containing
the upstream fix is available. Upgrade the pinned Pillow version, run the full
dependency audit and application tests, and confirm that `pip-audit` passes
without an exception. Reassess before 2027-01-31 even if no patched release is
available.
