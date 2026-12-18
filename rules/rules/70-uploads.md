# Uploads

**Scope:** files under `app/Http/**`, `app/Services/**`, `config/filesystems.php`.

1. Validate size and MIME in one shared method before storing, checking both the extension and
   the detected type (`mimes`, `mimetypes`, `max`). Why: `addMedia($file)` or `store()` straight
   from a controller trusts whatever the client sent.

2. Sanitize every SVG with an allowlist sanitizer, and reject the file if sanitizing fails. Add
   a backstop scan for `<script`, `on*=`, `javascript:` and `foreignObject`. Why: an SVG is a
   script container, and serving one from your own origin is stored XSS with extra steps.

3. Never allow executable types. Store uploads outside the web root, or serve them through a
   controller that sets `Content-Disposition: attachment` and a safe `Content-Type`. Why: a
   `.php` or `.html` file in a served directory is remote code execution or phishing on your
   domain.

4. Queue heavy post-processing (resizing, thumbnails, video transcoding, virus scan). Why: the
   upload request should not wait on the CPU, and a timeout mid-conversion leaves a broken file.

5. Never change a stored file's URL without a migration that rewrites the references. Why: the
   URL is data, and old rows keep pointing at the old path.

6. Keep the original file when you transform it, and record enough metadata to regenerate the
   derivatives. Why: a later size or format change otherwise needs the original back from a
   backup that may not include it.
