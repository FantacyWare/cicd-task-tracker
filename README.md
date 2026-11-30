# Shiplist: your first GitHub → Netlify pipeline

A small task tracker built with HTML, CSS, and JavaScript. Add, complete, filter,
and delete tasks. Tasks are saved in your browser's local storage. They do not
sync between computers, browsers, or the local and deployed sites.

This walkthrough assumes Windows and PowerShell. Do one checkpoint at a time.

## What you will build

```text
Edit code on Windows
        |
     git push
        |
      GitHub
        |-----------------------------|
        |                             |
 GitHub Actions CI             Netlify automatic deploy
 install → test → build        install → test → build → publish
                                      |
                                Live website
```

**CI (continuous integration)** checks your changes automatically. **CD
(continuous deployment)** publishes passing changes automatically.

GitHub Actions and Netlify run independently. Netlify also runs the tests, so a
failed test prevents that Netlify build from publishing. Netlify does not wait
for the GitHub Actions result. A failed new deploy leaves the last successful
production deploy in place.

## 1. Install the tools on Windows

1. Install **Node.js 24 or newer** from [Node.js downloads](https://nodejs.org/en/download).
   If you already have Node 26 installed, keep it. npm is included.
   GitHub Actions and Netlify use Node 24 as the project's baseline.
2. Install [Git for Windows](https://git-scm.com/downloads/win). Keep Git Credential
   Manager enabled and allow Git to run from the command line.
3. Install [Visual Studio Code](https://code.visualstudio.com/) to edit the project.
4. Close and reopen PowerShell after installing.
5. Run these commands separately:

```powershell
node --version
npm.cmd --version
git --version
```

**Checkpoint:** all three print a version, and Node's major version is 24 or newer.

This guide uses `npm.cmd` so PowerShell can run npm even when its script execution
policy blocks `npm.ps1`. There is no need to change your execution policy.

## 2. Open and run the project

1. Download the project ZIP and use Windows **Extract All**. Do not run it inside
   the ZIP viewer.
2. Open the extracted `cicd-task-tracker` folder in VS Code. This folder should
   contain `package.json`, `netlify.toml`, `src`, and `.github`.
3. In VS Code, choose **Terminal → New Terminal** and use PowerShell.
4. Run:

```powershell
npm.cmd ci
npm.cmd run verify
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000). Add a task, check it off,
try the filters, and refresh the page. Your tasks should still be there.

**Checkpoint:** nine tests pass, the build creates `dist`, and the app works in
your browser. Press **Ctrl+C** in the terminal to stop the server before the
following Git steps.

There are no third party npm dependencies. `npm ci` still checks the committed
lockfile and gives you the same installation step used in CI.

## 3. Create your GitHub account and repository

1. Create an account at [GitHub sign up](https://github.com/signup) and verify
   your email address.
2. While signed in, go to [Create a new repository](https://github.com/new).
3. Name it `cicd-task-tracker`.
4. Choose **Public** for this learning project.
5. Leave **Add a README**, **Add .gitignore**, and **Choose a license** unselected.
   The repository should be empty because your project already has files.
6. Create the repository and leave its page open.

**Checkpoint:** GitHub displays an empty repository and its HTTPS URL.

## 4. Make your first commit and push

Return to the terminal in the folder containing `package.json`.

Replace `Your Name` with your name. Replace the email placeholder with your Git
commit email. You can copy your GitHub-provided no-reply address from
[GitHub email settings](https://github.com/settings/emails) if you prefer.
These settings apply only to this repository.

```powershell
git init -b main
git config user.name "Your Name"
git config user.email "YOUR-GIT-COMMIT-EMAIL"
git add .
git commit -m "Add task tracker and CI pipeline"
```

Replace `YOUR-USERNAME` in the next command with your actual GitHub username,
or copy the HTTPS repository URL from your repository page.

```powershell
git remote add origin https://github.com/YOUR-USERNAME/cicd-task-tracker.git
git push -u origin main
```

On the first push, Git Credential Manager may open a browser to sign in to
GitHub. Complete that sign-in on your computer. A normal GitHub account password
does not work as a Git HTTPS password; use the browser sign-in flow.

Refresh your repository page, then open **Actions → CI** and open the run.
The **Test and build** job should complete successfully.

**Checkpoint:** source files are visible on GitHub, including
`.github/workflows/ci.yml`, and the workflow is green.

## 5. Create a Netlify account and connect GitHub

1. Go to [Netlify sign up](https://app.netlify.com/signup).
2. Sign up using GitHub and finish any account verification/onboarding shown.
3. Use the Free plan for this practice project if offered. Review the displayed
   usage limits when selecting a plan.
4. From your Netlify dashboard, choose **Add new project → Import a Git
   repository** (some screens say **Import from Git**).
5. Choose **GitHub** as the Git provider.
6. If asked, authorize/install the Netlify GitHub integration. Grant access to
   the `cicd-task-tracker` repository. You can select just this repository.
7. Select `cicd-task-tracker` in Netlify.

Signing in with GitHub and allowing Netlify to read a repository are separate
steps. Complete the repository permission step if Netlify asks for it.

**Checkpoint:** Netlify shows the deployment settings for your repository.

## 6. Deploy the website

The included `netlify.toml` defines the build command, output folder, and Node
version. Check that the import screen agrees with these values:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Base directory | Leave empty (repository root) |
| Build command | `npm run verify` |
| Publish directory | `dist` |
| Node.js version | `24` (already configured) |
| Environment variables / secrets to add | None |

Choose **Deploy project** (the wording may be **Publish**), wait for the build,
and watch its deploy log. You should see tests pass and the build complete.
Open the Netlify URL displayed after the deploy succeeds.

**Checkpoint:** Shiplist opens at your actual `https://...netlify.app` address.
Add a task and refresh to check the deployed app too. Your local development
tasks will not appear there because browser storage belongs to each origin.

## 7. Prove continuous deployment works

1. Edit `src/index.html` in VS Code.
2. Change the visible text `Version 1.0` to `Version 1.1` and save.
3. Run:

```powershell
npm.cmd run verify
git add src/index.html
git commit -m "Update visible version to 1.1"
git push
```

Watch the new GitHub Actions run and the new Netlify deploy. When Netlify marks
the production deploy successful, refresh your live URL.

**Checkpoint:** the live page displays `Version 1.1` without a manual upload.
You have now completed the full CI/CD loop.

## 8. Optional: prove a broken change is blocked

Do this after you have a successful live deployment.

1. In `src/tasks.js`, find the `addTask` function and change the new task's
   `completed: false` to `completed: true`.
2. Run `npm.cmd test`. The tests should fail: new tasks must start active.
3. For this deliberate failure exercise, commit and push the broken change:

```powershell
git add src/tasks.js
git commit -m "Practice: introduce a failing test"
git push
```

GitHub Actions should fail. Netlify's test step should also fail, keeping the
previous successful site online.

4. Restore `completed: false` in `addTask` and save.
5. Run `npm.cmd run verify`, then commit and push the fix:

```powershell
git add src/tasks.js
git commit -m "Fix new tasks to start active"
git push
```

**Checkpoint:** both services return to passing, and Netlify deploys the fix.

## Project map

```text
.github/workflows/ci.yml   GitHub Actions: install, test, build
.nvmrc                    Node major version for CI and compatible tooling
netlify.toml              Netlify: test, build, publish dist
package.json              Project commands
package-lock.json         Committed npm lockfile
scripts/build.mjs         Copies static source into a clean dist folder
scripts/serve.mjs         Local development/preview server
src/index.html            Page content and visible version
src/styles.css            Responsive styling
src/app.js                Browser interactions and local storage
src/tasks.js              Task logic covered by tests
src/icon.svg              Site icon
test/tasks.test.js        Nine automated tests using Node's test runner
```

`dist/` is generated and ignored by Git. Push source files; Netlify creates
`dist/` during its build. This static app has no server or database to provision.

## Quick troubleshooting

| Problem | What to check |
| --- | --- |
| `node` or `git` is not recognized | Reopen the terminal after installing; confirm command-line PATH options were enabled. |
| PowerShell blocks `npm.ps1` | Use `npm.cmd` as shown above. |
| npm cannot find `package.json` | Open the inner project folder containing that file, not its parent. |
| Port 3000 is already in use | Stop an old dev server with Ctrl+C, or run `$env:PORT = "3001"` before `npm.cmd run dev`. |
| Git says the remote already exists | Run `git remote -v`; if incorrect, use `git remote set-url origin YOUR-REPOSITORY-HTTPS-URL`. |
| GitHub repository does not appear in Netlify | Check which GitHub account is connected and the Netlify GitHub integration's selected repository access. |
| Netlify shows page not found | Confirm publish directory is `dist`, and the log shows a successful build containing `dist/index.html`. |
| Netlify build fails | Read the first failing command in its deploy log; run `npm.cmd run verify` locally and confirm Node 24. |
| There is no GitHub Actions run | Confirm `.github/workflows/ci.yml` was pushed and the branch is named `main`; check the Actions tab for any enablement prompt. |

## Official references

- [Deploy from a repository — Netlify](https://docs.netlify.com/start/quickstarts/deploy-from-repository/)
- [Build configuration — Netlify](https://docs.netlify.com/build/configure-builds/overview/)
- [Node.js build version — Netlify](https://docs.netlify.com/build/configure-builds/manage-dependencies/)
- [actions/checkout](https://github.com/actions/checkout)
- [actions/setup-node](https://github.com/actions/setup-node)

Hosting UI labels can change; use the repository import flow and the explicit
configuration values above if your screens use slightly different wording.
