# Hosting a course website at your college

The site is plain files: no database, no server program, no logins. Any college web server can host it
(IIS, Apache or nginx), and it doesn't need Vercel or a personal account.

## 1. Agree on the address with IT

Send IT this message:

> I have a course website for [course code and name] that I'd like the college to host.
> - It is a static site: HTML, CSS, JavaScript and pictures. No database, server code, logins or cookies.
> - It collects no student data. Progress stays in each student's own browser.
> - Students write and run code in the page. It runs on their own device, never on your server.
> - Size: about [size of the zip] MB. It runs on IIS, Apache or nginx.
>
> Could you please tell me:
> 1. The exact web address it will have, for example `https://java101.college.edu/` or `https://www.college.edu/java101/`. I need this before I make the files.
> 2. That the address uses HTTPS.
> 3. That the site can be shown inside our learning system, so the server must not send `X-Frame-Options` for it.
> 4. How I should send you updated files during the term.

## 2. Make the zip for that address

Ask your AI assistant with prompt 4 in `PROMPT.md`, or run it yourself in the project folder:

| Address from IT | Command |
|---|---|
| Its own address, `https://java101.college.edu/` | `npm run build:college` |
| A folder, `https://www.college.edu/java101/` | `npm run build:college -- /java101` |

The zip appears in the `college-upload` folder. To look at it first, run `npm run preview:college`.
With code labs the zip is about 5 MB for Java and 13 MB for Python on top of the rest. Languages you don't use are left out.
A zip works only at the address it was made for. If the address changes, make a new zip.

## 3. Send it to IT

Send the zip. It contains `INSTALL-FOR-IT.txt` with the install steps, server settings and checks for that address.

## 4. Check it

Open the address on a computer and on a phone. Look at the course map, one lesson, one game, one lab and one cheat sheet.
In the lab, press **Check my code** (or **Check my work**). If the page says the code runner didn't load, ask IT to check that `.wasm`, `.bin` and `.zip` files
are served (see `INSTALL-FOR-IT.txt`).

## 5. Add it to your course

- **Link:** in Blackboard Ultra, **+ → Create → Link**, paste the address of a unit, and choose to open it in a new window. This works best on phones.
- **Inside the page:** add an HTML block with
  `<iframe src="https://YOUR-ADDRESS/YOUR-UNIT/1/" title="Unit A" width="100%" height="900" style="border:0" allowfullscreen></iframe>`

Canvas and Moodle have the same two options. Check it with the student view.

## 6. Update it

Change the content, make a new zip with the same command, and send it to IT to replace the old files.
Students keep their progress as long as the web address and the `storageKey` setting stay the same.

## If the college prefers GitHub

1. Put the project in the college's GitHub organization.
2. **Settings → Pages → Source:** GitHub Actions.
3. **Settings → Secrets and variables → Actions → Variables:** add `DEPLOY_PAGES` = `true`.
4. Push to `main`. The site appears at `https://<organization>.github.io/<repository>/` and updates with every push.

A private repository needs a paid or Education plan for Pages. A public one doesn't.
