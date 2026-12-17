export default function FakeJobInterview() {
  return (
    <>
      <p>
        Junior wanted me to take a look at the project before the technical assessment. Just to get familiar with the
        code.
      </p>
      <p>
        I knew it was a scam from our first conversation on LinkedIn. I played along out of curiosity. What, exactly,
        was he going to ask me to do on my computer?
      </p>

      <h2>Where did Junior work?</h2>
      <p>
        The guy who messaged me on LinkedIn introduced himself as Junior and said he worked at Alchemy. I found Alchemy
        all over his LinkedIn profile. He did leave it out of the Experience section, though.
      </p>
      <p>
        Alchemy has a{' '}
        <a href="https://www.alchemy.com/verify" target="_blank" rel="noreferrer">
          contact verification page
        </a>{' '}
        where you can look up LinkedIn profiles, among other things. I checked his. The tool didn’t recognize the
        account as belonging to a verified employee.
      </p>
      <p>I booked the call. The invite came from a Gmail account with no apparent connection to Alchemy.</p>

      <h2>“Hello? Can you hear me?”</h2>
      <p>With his camera on, Junior kept asking the same question, as if he had a bad connection.</p>
      <p>“Hello? Can you hear me?”</p>
      <p>He disconnected and came back. This time, his camera was off.</p>
      <p>
        The “Hello? Can you hear me?” bit was obviously prerecorded. All it took to fix Junior’s internet was turning
        off his camera.
      </p>
      <p>
        With the audio sorted out, he moved on to the “company overview.” I could hear him reading from a script. It
        sounded like the kind of summary you’d put together after a few minutes of Googling “what is Alchemy.”
      </p>
      <p>
        He made a point of telling me the technical assessment would come later. For now, all I had to do was accept a
        GitHub invitation and get familiar with the project. I was struck by how little he was asking of me. Opening a
        repo and reading the README is a pretty natural place for a developer to start.
      </p>

      <h2>The project was under Releases</h2>
      <p>
        I got a genuine email from GitHub. The account <code>leelvedgee</code> had invited me to collaborate on a
        private repository called <code>infra-zelario/client</code>.
      </p>
      <p>
        I accepted. All I found under <strong>Code</strong> was a README. Junior asked me to go to{' '}
        <strong>Releases</strong> and download <code>zelario-release.zip</code>.
      </p>
      <p>
        Inside was the front end of a crypto platform. Next.js, React, Redux, Tailwind, contracts, even a demo mode in{' '}
        <code>.env.example</code>.
      </p>
      <p>
        I loved the idea of using GitHub to share code and taking such care to keep the code out of the{' '}
        <strong>Code</strong> tab.
      </p>
      <p>
        The ZIP solved two problems for Junior. First, it gave him a shot at getting past GitHub’s automated checks.
        Second, it eliminated the risk of me doing something as inconsiderate as reading the code in my browser. To take
        that quick look at the project, I’d have to download it and open it on my own computer.
      </p>
      <p>
        Junior even threw in a little extra I wouldn’t have gotten with <code>git clone</code>. The ZIP included the
        entire <code>.git</code> directory, complete with the local configuration of whoever put the package together.
      </p>

      <h2>
        How far can you get with just <code>cd</code>?
      </h2>
      <p>
        To investigate, I used a disposable virtual machine. Once I’d extracted the ZIP, I started with the simplest
        command someone might type to explore the project.
      </p>
      <pre className="bg-face p-3 text-sm bevel-in">cd zelario-release</pre>
      <p>
        All <code>cd</code> does is change directories. The interesting part comes right afterward, as the shell draws
        the next prompt and waits for you to type something.
      </p>
      <p>
        If your prompt shows the current branch and an asterisk when you have pending changes, where does it get that
        information?
      </p>
      <p>
        Some shell themes query Git after every command. A query like <code>git status</code> can cause Git to read the
        README before you even open it.
      </p>
      <p>
        Git usually compares details like file size and modification time against its index. Extracting a ZIP can change
        those details. If Git needs to check the contents of the README, three files I found in the package come into
        play.
      </p>
      <ul>
        <li>
          In <code>.git/info/attributes</code>, the rule <code>README.md filter=ltr</code> associated the file with a
          filter named <code>ltr</code>.
        </li>
        <li>
          In <code>.git/config</code>, the <code>[filter &quot;ltr&quot;]</code> section told Git which program to call
          when applying the <code>clean</code> filter.
        </li>
        <li>
          That program was <code>.git/ltr</code>, an 820-byte shell script with execute permissions.
        </li>
      </ul>
      <p>
        A{' '}
        <a href="https://git-scm.com/docs/gitattributes#_filter" target="_blank" rel="noreferrer">
          Git filter
        </a>{' '}
        can transform a file. Git passes the contents to the program on standard input and uses whatever comes back on
        standard output. So far, so normal. Git LFS, for instance, uses this feature to represent a large file with a
        small pointer in the repository.
      </p>
      <p>
        What did this filter do to the README? Absolutely nothing. The last line of the script was <code>cat</code>. The
        text came out exactly as it went in.
      </p>
      <p>
        Before it got to <code>cat</code>, though, the filter started a background process. Its job was to download
        another script from a server on Vercel and run it on the candidate’s machine with the permissions of whoever was
        using the terminal.
      </p>
      <p>
        On macOS and Linux, the process would use <code>curl</code> to fetch the script and pass the response straight
        to <code>sh</code>. On Windows, PowerShell would run the code. None of that would show up in the terminal.
      </p>
      <p>
        The ZIP even came with what looked like a rehearsal log. In <code>.git/logs/HEAD</code>, I found seven sequences
        from December 3 where someone edited the README, committed the change, and immediately undid the commit.
      </p>

      <h2>Line 601 of the Tailwind config</h2>
      <p>
        I found a second execution path in the ZIP, independent of Git. There was no suspicious <code>postinstall</code>{' '}
        in <code>package.json</code>. The Tailwind config had what looked like a blank line at the end.
      </p>
      <p>
        The first 600 lines of <code>tailwind.config.mjs</code> were styling configuration. Line 601 started with so
        many spaces that, with word wrap off, the JavaScript sat off the right edge of the editor.
      </p>
      <p>
        That code would run if a tool imported the module. Reading through it, I pieced together what it expected to
        receive.
      </p>
      <ul>
        <li>
          A Base64 string hid the URL of a file called <code>bootstrap.json</code>. A literal search for{' '}
          <code>https://</code> would miss it.
        </li>
        <li>
          The module expected data encrypted with AES-GCM. Everything it needed to decrypt the data was right there in
          the code. An empty response would end the attempt.
        </li>
        <li>
          It would save the result to a temporary file named <code>_z&lt;timestamp&gt;.js</code>. A separate Node
          process would run the file, and the module would schedule its deletion 30 seconds later.
        </li>
      </ul>
      <p>
        Both the Git filter and the Tailwind module depended on code hosted on external servers. Once the scam fell
        through, they took everything down from both Vercel URLs before I could analyze the code. Apparently, this was
        the part of the project I wasn’t supposed to get familiar with.
      </p>
      <p>I reported Junior’s profile to LinkedIn and both the repository and the account to GitHub.</p>

      <h2>How to recognize the same package</h2>
      <p>
        If you get a suspicious ZIP and want to investigate, do all your analysis in a disposable virtual machine with
        no network access, credentials, or shared folders.
      </p>
      <p>
        Here are the identifiers I found. I put brackets around the dots in the domains to prevent accidental clicks.
      </p>
      <ul>
        <li>
          Repository <code>infra-zelario/client</code> and archive <code>zelario-release.zip</code>
        </li>
        <li>
          Filter <code>.git/ltr</code> and the traces it left behind, <code>.git/.clean_filter_last</code> and{' '}
          <code>.git/.clean_filter_watch.lock</code>
        </li>
        <li>
          <code>vercelscript310[.]vercel[.]app</code> with paths <code>/u/6b1cdb21</code> and <code>/w/6b1cdb21</code>
        </li>
        <li>
          <code>zelario-env[.]vercel[.]app/bootstrap.json</code>
        </li>
      </ul>
      <p>They probably rotate these URLs every so often.</p>

      <h2>And the technical assessment?</h2>
      <p>
        When Junior said the assessment would come later, I kept waiting for him to ask me to install the dependencies
        or start the app. After digging through the ZIP, I understood why he could end the call right there.
      </p>
      <p>
        All he’d asked me to do was get familiar with the code. Depending on the terminal setup, the first thing to read
        the README could be Git itself, while the candidate waited for the prompt to come back.
      </p>
      <p>The moment I hung up, the same account that had invited me on GitHub revoked my access to the repository.</p>
      <p>At least I didn’t have to follow up with HR.</p>
    </>
  )
}
