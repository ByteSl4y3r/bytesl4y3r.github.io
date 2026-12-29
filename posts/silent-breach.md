# Silent Breach

**CyberDefenders** · 2025-07-20 · Amr Khaled (ByteSlayer) · [Original on Medium](https://medium.com/@amrk5204/silent-breach-lab-writeup-2aecb6761464)

![Silent Breach · Figure 1](images/silent-breach-01.png)

[Open the CyberDefenders lab](https://cyberdefenders.org/blueteam-ctf-challenges/silent-breach/)

**Scenario**:

The IMF is hit by a cyber attack compromising sensitive data. Luther sends Ethan to retrieve crucial information from a compromised server. Despite warnings, Ethan downloads the intel, which later becomes unreadable. To recover it, he creates a forensic image and asks Benji for help in decoding the files.

**resources**:

- [Windows Mail Artifacts: Microsoft HxStore.hxd (email) Research](https://boncaldoforensics.wordpress.com/2018/12/09/microsoft-hxstore-hxd-email-research/)

## Question 1

> **What is the MD5 hash of the potentially malicious EXE file the user downloaded?**

after we open the **ethanPC.ad1 on FTK Imager** .When we mention downloaded first to come to your mind is the **“/Downloads”** folder which we found a .pdf.exe file which is the malicious exe

![IMF-Info.pdf.exe](images/silent-breach-02.png)

*IMF-Info.pdf.exe*

![Silent Breach · Figure 3](images/silent-breach-03.png)

so we exported the File Hash list and then we open the csv file to get the hash of the exe

![Silent Breach · Figure 4](images/silent-breach-04.png)

> **Answer:336a7cf476ebc7548c93507339196abb**

## Question 2

> **What is the URL from which the file was downloaded?**

To identify the source URL of a downloaded file, there are two primary forensic approaches:

### 1. Zone.Identifier Alternate Data Stream (ADS) — Most Direct Method

When a file is downloaded via an internet browser or other internet-connected applications on Windows (using the NTFS file system), a metadata stream called `Zone.Identifier` is often attached to the file. This is an **Alternate Data Stream (ADS)** that contains zone and source information.

The contents typically look like this:

![Silent Breach · Figure 5](images/silent-breach-05.png)

**This is the most reliable and immediate way to retrieve the download URL**, as long as the file remains on an NTFS volume and hasn’t been altered or moved.

### 2. Browser History or Download Logs — Fallback Method

If the `Zone.Identifier` ADS is missing (e.g., due to the file being copied to a FAT32 device, compressed into an archive, modified, or stripped by antivirus software), the next best approach is to examine the browser history and download records.

```text
C:\Users\<Username>\AppData\Local\<BrowserVendor>\<BrowserName>\User Data\Default\
```

As a secondary validation method, we examined the browser history. Only **Microsoft Edge** and **Google Chrome** were found on the system. Analysis confirmed that the user had used **Microsoft Edge** to perform the download.

Microsoft Edge stores browsing and download activity in SQLite databases located in:

```text
C:\Users\ethan\AppData\Local\Microsoft\Edge\User Data\Default\
```

![Silent Breach · Figure 6](images/silent-breach-06.png)

we open the downloads table then we scroll to the right to get the URL

![Silent Breach · Figure 7](images/silent-breach-07.png)

> **Answer:** `http://192.168.16.128:8000/IMF-Info.pdf.exe`

## Question 3

> **What application did the user use to download this file?**

Already known from the previous question

> Answer: **Microsoft Edge**

## Question 4

> **By examining Windows Mail artifacts, we found an email address mentioning three IP addresses of servers that are at risk or compromised. What are the IP addresses?**

To extract the IP addresses mentioned in a suspicious email, we investigated **Windows Mail artifacts** located in the following path:

```text
 Users\<user>\Appdata\Local\Packages\microsoft.windowscommunicationsapps_8wekyb3d8bbwe\LocalState\
```

This file is part of the Windows Mail application’s storage and may contain cached content from received or sent emails, including email addresses, IP addresses, and other indicators of compromise.

We loaded the `HxStore.hxd` file into **FTK Imager** for forensic analysis.

Using FTK’s built-in **filtering and regex search** capabilities, we applied the following **regular expression** to extract IPv4 addresses:

![Silent Breach · Figure 8](images/silent-breach-08.png)

```text
\b(?:\d{1,3}\.){3}\d{1,3}\b
```

This pattern matches standard IPv4 addresses and is sufficient for locating all IP-like values.

After extracting and searching for “Risk” and IP-like strings, the following addresses were found:  
 `145.67.29.88`, `212.33.10.112`, and `192.168.16.128`

![Silent Breach · Figure 9](images/silent-breach-09.png)

> **Answer:145.67.29.88, 212.33.10.112, 192.168.16.128**

## Question 5

> **By examining the malicious executable, we found that it uses an obfuscated PowerShell script to decrypt specific files. What predefined password does the script use for encryption?**

To solve this, we started by analyzing the malicious executable using **Detect It Easy (DIE)**.

- The file is a 64-bit Windows executable (`.exe`) with the name `IMF-info.pdf.exe`.

![Silent Breach · Figure 10](images/silent-breach-10.png)

The **overlay** section indicates that this executable contains **compiled JavaScript code**, likely from **Node.js**, **Electron**, or a similar JS runtime environment. This strongly suggests the binary may embed a JavaScript or PowerShell dropper using:

- `Node.js` to spawn PowerShell
- `JScript/HTA-style stagers`

This aligns with your scenario that a **PowerShell script is used for decryption,** it may be embedded in the JavaScript code.

![Silent Breach · Figure 11](images/silent-breach-11.png)

To analyze the file’s content without fully reversing it, we used **FLOSS (FireEye’s Lateral Obfuscation String Solver)** to extract readable and deobfuscated strings from the binary.

- The output was saved into a `.txt` file
- The file was very large, so scrolling through it manually would be inefficient

Since the question specifically mentions the use of a **PowerShell script**, we searched the FLOSS output for terms related to PowerShell.

In particular, we filtered the strings using:

```text
.ps1
```

This helped us quickly locate the portion of the script or file path that referenced a PowerShell script.

![Silent Breach · Figure 12](images/silent-breach-12.png)

we found this obfuscated script

> This edition omits the raw script excerpts. The investigation notes below describe the evidence.

By analyzing the structure of the PowerShell script, we observed that the payload undergoes **two layers of obfuscation** before execution:

1. **Base64 Encoding**
1. **String Reversal**

This means the actual malicious script was first Base64-encoded, and then the resulting string was reversed before being embedded.

To recover the original PowerShell content, we copied the encoded string and used **CyberChef** with the following operations:

- **“Reverse”** — to undo the character order
- **“From Base64”** — to decode the original script

This revealed the full deobfuscated PowerShell payload, which included the predefined password used for decryption.

> The lab decryption password is omitted here.

## Question 6

> **After identifying how the script works, decrypt the files and submit the secret string.**

from the scenario we Know that we have encrypted files we need to recover

![Silent Breach · Figure 13](images/silent-breach-13.png)

From the scenario details, we know that several files on the user’s **Desktop** were encrypted by the malicious executable. After deobfuscating the PowerShell script in the previous step, we obtained both the **decryption logic** and the **predefined password** used by the attacker.

We navigated to the user’s Desktop and identified the encrypted files. After extracting them, we used the **deobfuscated PowerShell code** as a base to build a custom **decryption script**.



we managed to get **IMF-Secret.decrypted.pdf** which contain

![Silent Breach · Figure 15](images/silent-breach-15.png)

And the other File **IMF-Mission.decrypted.pdf** which contain

![Silent Breach · Figure 16](images/silent-breach-16.png)

> **Answer: CyberDefenders{N3v3r_eX3cuTe_F!l3$_dOwnL0ded_fr0m_M@lic10u5_$erV3r}**

## Thanks For Reading Hope it was useful
