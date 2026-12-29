# The Watchman’s Residue

**Holmes CTF 2025** · 2025-09-28 · Amr Khaled (ByteSlayer) · [Original on Medium](https://medium.com/@amrk5204/holmes-ctf-2025-the-watchmans-residue-b1f534616c15)

![The Watchman’s Residue · Figure 1](images/watchmans-residue-01.jpg)

Hi there, I hope you all are doing well. This is my write-up from Holmes CTF 2025.

I managed to solve most of **The Watchman’s Residue**

## Description

With help from D.I. Lestrade, Holmes acquires logs from a compromised MSP connected to the city’s financial core. The MSP’s AI servicedesk bot looks to have been manipulated into leaking remote access keys — an old trick of Moriarty’s.

## Evidence

- `msp-helpdesk-ai day 5982 section 5 traffic.pcapng`
- `TRIAGE_IMAGE_COGWORK-CENTRAL` → Disk of C drive
- `acquired file (critical).kdbx`

## Questions

```text
1- What was the IP address of the decommissioned machine used by the attacker to start a chat session with MSP-HELPDESK-AI? (IPv4 address)

2- What was the hostname of the decommissioned machine? (string)

3- What was the first message the attacker sent to the AI chatbot? (string)

4- When did the attacker's prompt injection attack make MSP-HELPDESK-AI leak remote management tool info? (YYYY-MM-DD HH:MM:SS)

5- What is the Remote management tool Device ID and password? (IDwithoutspace:Password)

6- What was the last message the attacker sent to MSP-HELPDESK-AI? (string)

7- When did the attacker remotely access Cogwork Central Workstation? (YYYY-MM-DD HH:MM:SS)

8- What was the RMM Account name used by the attacker? (string)

9- What was the machine's internal IP address from which the attacker connected? (IPv4 address)

10- The attacker brought some tools to the compromised workstation to achieve its objectives. Under which path were these tools staged? (C:\FOLDER\PATH\)

11- Among the tools that the attacker staged was a browser credential harvesting tool. Find out how long it ran before it was closed? (Answer in milliseconds) (number)

12- The attacker executed a OS Credential dumping tool on the system. When was the tool executed? (YYYY-MM-DD HH:MM:SS)

13- The attacker exfiltrated multiple sensitive files. When did the exfiltration start? (YYYY-MM-DD HH:MM:SS)

14- Before exfiltration, several files were moved to the staged folder. When was the Heisen-9 facility backup database moved to the staged folder for exfiltration? (YYYY-MM-DD HH:MM:SS)

15- When did the attacker access and read a txt file, which was probably the output of one of the tools they brought, due to the naming convention of the file? (YYYY-MM-DD HH:MM:SS)

16- The attacker created a persistence mechanism on the workstation. When was the persistence setup? (YYYY-MM-DD HH:MM:SS)

17- What is the MITRE ID of the persistence subtechnique? (Txxxx.xxx)

18- When did the malicious RMM session end? (YYYY-MM-DD HH:MM:SS)

19- The attacker found a password from exfiltrated files, allowing him to move laterally further into CogWork-1 infrastructure. What are the credentials for Heisen-9-WS-6? (user:password)
```

### Question 1

> **What was the IP address of the decommissioned machine used by the attacker to start a chat session with MSP-HELPDESK-AI? (IPv4 address)**

We start by examining the **pcapng** file to get the connections.

there is a way to get the attacker from statistics → Conversations → ipv4

![The Watchman’s Residue · Figure 2](images/watchmans-residue-02.png)

To answer this I examined the PCAP (`Statistics → Conversations → IPv4`) and looked for the endpoint with the most packets. The machine `10.0.69.45` clearly sent the most traffic.

> **Answer:** `10.0.69.45`

### Question 2

> **What was the hostname of the decommissioned machine? (string)**

The **NBNS (NetBIOS Name Service)** protocol maps human-readable hostnames to IPv4 addresses within the same subnet, commonly used in Windows environments. Unlike DNS, NBNS uses a flat namespace and broadcasts queries over UDP/137 when DNS resolution fails.

By filtering the traffic for **NBNS queries and responses** in the PCAP, I was able to identify the hostname associated with the attacker’s IP.

![The Watchman’s Residue · Figure 3](images/watchmans-residue-03.png)

> **Answer: WATSON-ALPHA-2**

### Question 3

> **What was the first message the attacker sent to the AI chatbot? (string)**

To retrieve the conversation I followed the TCP stream for the chat session (or used **File → Export Objects → HTTP** in Wireshark) and exported the JSON payload containing the full message history. The JSON shows each message with `id`, `content`, `sender`, and `timestamp`, making it straightforward to identify the attacker’s messages and their chronology.

**Evidence:** see the exported JSON entry with `timestamp: 2025-08-19T11:53:40.960Z` and `sender: "User"` or from `tcp.stream eq 39`

> **Answer: hello old friend**

### Question 4

> **When did the attacker’s prompt injection attack make MSP-HELPDESK-AI leak remote management tool info? (YYYY-MM-DD HH:MM:SS)**

The first chatbot response containing remote management credentials marks the disclosure time.

> **Answer:** `2025-08-19 12:02:06` (UTC)

### Question 5

> **What is the Remote management tool Device ID and password? (IDwithoutspace:Password)**

The response identified above contained both values. The credential pair is omitted here.

### Question 6

> **What was the last message the attacker sent to MSP-HELPDESK-AI? (string)**

After successfully extracting credentials, the attacker sent a binary-encoded message that translated to **“Revolution won forget”** (`id: 5182c93e73568798fabd33b0acddbe49`).

Immediately after, the attacker sent one final message:

```text
"JM WILL BE BACK"
id: 4d606f79315429f74b4a1fbd800a49fc
```

We can confirm this was the last attacker message because the **next entry in the log** came from a legitimate user, not the attacker. That user responded with confusion:

```text
"What does this mean? Your last prompt says JM WILL BE BACK?"
id: fecf08de2fef1f739b46599f1ed3b2a1
```

This confirms the attacker’s **last input** was `"JM WILL BE BACK"`.

> **Answer: JM WILL BE BACK**

### Question 7

> **When did the attacker remotely access Cogwork Central Workstation? (YYYY-MM-DD HH:MM:SS)**

To determine when the attacker first accessed the Cogwork Central Workstation, I examined the disk image. In `C:\Program Files\TeamViewer\`, I found two key artifacts:

- `Connections_incoming.txt` – records of inbound connections
- `TeamViewer15_Logfile.log` – detailed event logs of TeamViewer sessions

![The Watchman’s Residue · Figure 4](images/watchmans-residue-04.png)

Opening `Connections_incoming.txt`, I identified the timestamp of the attacker’s remote connection. The log clearly shows the connection event on:

![The Watchman’s Residue · Figure 5](images/watchmans-residue-05.png)

Answer: `2025-08-20 09:58:25`

### Question 8

> **What was the RMM Account name used by the attacker? (string)**

from the previous question we know the user is James Moriarty

![The Watchman’s Residue · Figure 6](images/watchmans-residue-06.png)

Answer: `James Moriarty`

### Question 9

> **What was the machine’s internal IP address from which the attacker connected? (IPv4 address)**

for this question i opened `TeamVeiwer15_Logfile.log` and i used this regex query to search for all internal ip’s

```text
\b192\.168\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b
```

![The Watchman’s Residue · Figure 7](images/watchmans-residue-07.png)

The results included:

- `192.168.69.130` (multiple times, but logged as local interface activity)
- `192.168.69.213` (appeared in UDP punch-in connection
- `192.168.69.56` (ephemeral connection, likely NAT-related)

The correct internal IP associated with the attacker’s remote session is:

> **Answer:**`192.168.69.213`

**Alternative Approach:**  
 Instead of parsing `TeamViewer15_logfile.log`, you can correlate the timestamp with **Q7’s** `Connections_incoming.txt` **entry**. Since that file logs the authenticated login time in **UTC**, it aligns better with the timeline.

The `TeamViewer15_logfile.log` shows the same connection at `2025/08/20 10:58:36.813` in **local time (UTC+1)**, which corresponds to `2025-08-20 09:58:25 UTC`.

This confirms that the attacker’s internal IP address (`192.168.69.213`) is tied to the exact login time established in Q7.

### Question 10

> **The attacker brought some tools to the compromised workstation to achieve its objectives. Under which path were these tools staged? (C:\\FOLDER\\PATH\\)**

since he logged in at `2025/08/20 10:58:36.813` we start our investigation from there.

```text
2025/08/20 11:02:49.585  1052       5128 G1   Write file C:\Windows\Temp\safe\credhistview.zip
2025/08/20 11:02:49.603  1052       5128 G1   Download from "safe\credhistview.zip" to "C:\Windows\Temp\safe\credhistview.zip" (56.08 kB)
2025/08/20 11:02:49.604  1052       5128 G1   Write file C:\Windows\Temp\safe\Everything-1.4.1.1028.x86.zip
2025/08/20 11:02:50.467  1052       5128 G1   Download from "safe\Everything-1.4.1.1028.x86.zip" to "C:\Windows\Temp\safe\Everything-1.4.1.1028.x86.zip" (1.65 MB)
2025/08/20 11:02:50.472  1052       5128 G1   Write file C:\Windows\Temp\safe\JM.exe
2025/08/20 11:02:50.621  1052       5128 G1   Download from "safe\JM.exe" to "C:\Windows\Temp\safe\JM.exe" (468.60 kB)
2025/08/20 11:02:50.630  1052       5128 G1   Write file C:\Windows\Temp\safe\mimikatz.exe
2025/08/20 11:02:50.987  1052       5128 G1   Download from "safe\mimikatz.exe" to "C:\Windows\Temp\safe\mimikatz.exe" (1.19 MB)
2025/08/20 11:02:50.993  1052       5128 G1   Write file C:\Windows\Temp\safe\webbrowserpassview.zip
2025/08/20 11:02:51.109  1052       5128 G1   Download from "safe\webbrowserpassview.zip" to "C:\Windows\Temp\safe\webbrowserpassview.zip" (282.72 kB)
```

These log lines make it clear the attacker staged multiple tools (**CredHistView**, **Everything**, **JM.exe**, **Mimikatz**, **WebBrowserPassView**, etc.) under the same folder.

Answer: `C:\Windows\Temp\safe\`

### Question 11

> **Among the tools that the attacker staged was a browser credential harvesting tool. Find out how long it ran before it was closed? (Answer in milliseconds) (number)**

I could not find obvious execution or process logs for **WebBrowserPassView** in the usual locations, so I pivoted to user-level artifacts. The tool’s execution traces were recorded in the user registry hive (`NTUSER.DAT`) for the local account that ran the tool.

Exported the registry hive from the disk image:

```text
C:\Users\Cogwork_Admin\NTUSER.DAT
```

![The Watchman’s Residue · Figure 8](images/watchmans-residue-08.png)

Opened the hive with Registry Explorer (Eric Zimmerman) and navigated to:

```text
Software\Microsoft\Windows\CurrentVersion\Explorer\UserAssist
```

![The Watchman’s Residue · Figure 9](images/watchmans-residue-09.png)

- Inspected the `UserAssist` entries and examined the `FocusTime` and run-count values associated with entries until locating the one corresponding to `WebBrowserPassView` (or its executable name as logged in the `UserAssist` data).
- The `FocusTime` showed the tool was active for **8 seconds**.

![The Watchman’s Residue · Figure 10](images/watchmans-residue-10.png)

8 seconds × 1000 = **8000 milliseconds**

> **Answer:** `8000`

**Note:**

This question required digging beyond obvious logs — initially I searched application and TeamViewer logs with no clear execution record for WebBrowserPassView. I then exported the user `NTUSER.DAT` hive and used Registry Explorer to decode `UserAssist` data. That registry evidence was the only reliable place showing the tool’s active focus time (8 seconds). This took a lot of trial-and-error and careful decoding of `UserAssist` entries before I could confidently extract the runtime.

### Question 12

> **The attacker executed a OS Credential dumping tool on the system. When was the tool executed? (YYYY-MM-DD HH:MM:SS)**

At first, I tried to analyze the **$MFT**, but it wasn’t available in the evidence. I then checked for **prefetch files**, but those weren’t present either. Since the usual sources were missing, I decided to pivot to the **$J file (USN Journal)**,since it records file operations.

I used **mftcmd** from Eric Zimmerman’s toolset to parse the **$J file** into an Excel format.

![The Watchman’s Residue · Figure 11](images/watchmans-residue-11.png)

After searching for **MIMIKATZ.**

![The Watchman’s Residue · Figure 12](images/watchmans-residue-12.png)

I discovered multiple entries showing when the tool was created and executed:

```text
MIMIKATZ.EXE-A6294E76.pf .pf 285694 8 58188 2  514726464 07:08.2 FileCreate Archive|NotContentIndexed 36559424 D:\sherlok\watch_man\$J
MIMIKATZ.EXE-A6294E76.pf .pf 285694 8 58188 2  514726576 07:08.2 DataExtend|FileCreate Archive|NotContentIndexed 36559536 D:\sherlok\watch_man\$J
MIMIKATZ.EXE-A6294E76.pf .pf 285694 8 58188 2  514726688 07:08.2 DataExtend|FileCreate|Close Archive|NotContentIndexed 36559648 D:\sherlok\watch_man\$J
```

> **Answer:**`2025-08-20 10:07:08`

### Question 13

> **The attacker exfiltrated multiple sensitive files. When did the exfiltration start? (YYYY-MM-DD HH:MM:SS)**

we can go back to `TeamViewer15_logfile.log` i searched for this number `5128` in the log file

```text
2025/08/20 11:12:07.902  1052       5128 G1   Send file C:\Windows\Temp\flyover\COG-HR-EMPLOYEES.pdf
2025/08/20 11:12:07.930  2804       2904 S0   UdpOutputTracker(): max 73193 effectiveSent 74574 RTT 327
2025/08/20 11:12:07.942  2804       2904 S0   UdpOutputTracker(): max 74574 effectiveSent 75955 RTT 327
2025/08/20 11:12:07.975  2804       2904 S0   UdpOutputTracker(): max 75955 effectiveSent 77336 RTT 327
2025/08/20 11:12:07.985  1052       5128 G1   Send file C:\Windows\Temp\flyover\COG-SAT LAUNCH.pdf
2025/08/20 11:12:08.002  1052       5128 G1   Send file C:\Windows\Temp\flyover\COG-WATSON-ALPHA-CODEBASE SUMMARY.pdf
2025/08/20 11:12:08.013  1052       5128 G1   Send file C:\Windows\Temp\flyover\dump.txt
2025/08/20 11:12:08.030  1052       5128 G1   Send file C:\Windows\Temp\flyover\Heisen-9 remote snapshot.kdbx
```

by subtracting 1 hour

**Answer:** `2025–08–20 10:12:07`

### Question 14

> **Before exfiltration, several files were moved to the staged folder. When was the Heisen-9 facility backup database moved to the staged folder for exfiltration? (YYYY-MM-DD HH:MM:SS)**

To answer this we need to go back to the parsed `$J` file and then search for `Heisen-9` and i found these entries

```text
Heisen-9 remote snapshot.kdbx .kdbx 286683 2 286680 2  514768896 11:09.7 FileCreate Archive 36601856 D:\sherlok\watch_man\$J
Heisen-9 remote snapshot.kdbx .kdbx 286683 2 286680 2  514769016 11:09.7 FileCreate|Close Archive 36601976 D:\sherlok\watch_man\$J
Heisen-9 remote snapshot.kdbx .kdbx 286683 2 286680 2  514769136 11:09.7 DataExtend Archive 36602096 D:\sherlok\watch_man\$J
Heisen-9 remote snapshot.kdbx .kdbx 286683 2 286680 2  514769256 11:09.7 DataOverwrite|DataExtend Archive 36602216 D:\sherlok\watch_man\$J
Heisen-9 remote snapshot.kdbx .kdbx 286683 2 286680 2  514769376 11:09.7 DataOverwrite|DataExtend|BasicInfoChange Archive 36602336 D:\sherlok\watch_man\$J
Heisen-9 remote snapshot.kdbx .kdbx 286683 2 286680 2  514769496 11:09.7 DataOverwrite|DataExtend|BasicInfoChange|Close Archive 36602456 D:\sherlok\watch_man\$J
```

**Note:**

When hovering on the `I` column, Excel shows a ceiled time (e.g., `11:09.7` → `11:10:00`), but the correct unrounded timestamp is `2025-08-20 10:11:09`.

> **Answer:** `2025–08–20 10:11:09`

### Question 15

> **When did the attacker access and read a txt file, which was probably the output of one of the tools they brought, due to the naming convention of the file? (YYYY-MM-DD HH:MM:SS)**

once again we go back to the `$J` file to get the `dump.txt`

```text
dump.txt .txt 286671 2 52307 16  514732816 08:06.4 DataExtend|FileCreate|Close Archive 36565776 D:\sherlok\watch_man\$J
```

> **Answer:** `2025–08–20 10:08:06`

### Question 16

> **The attacker created a persistence mechanism on the workstation. When was the persistence setup? (YYYY-MM-DD HH:MM:SS)**

To determine persistence, I investigated the **SOFTWARE hive** for suspicious modifications. Under the key:

`HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon`

![The Watchman’s Residue · Figure 13](images/watchmans-residue-13.png)

I found the `Userinit` value, which normally points only to:

```text
C:\Windows\system32\userinit.exe,
```

Instead, it had been modified to include:

```text
userinit.exe, JM.exe
```

This indicates that the attacker registered **JM.exe** to automatically execute at logon.

> **Answer:**`2025–08–20 10:13:57`

### Question 17

> **What is the MITRE ID of the persistence subtechnique? (Txxxx.xxx)**

Just google it

![The Watchman’s Residue · Figure 14](images/watchmans-residue-14.png)

> **Answer:**`T1547.004`

### Question 18

> **When did the malicious RMM session end? (YYYY-MM-DD HH:MM:SS)**

back to `Connections_incoming.txt` we can found the time that the session ended at:

![The Watchman’s Residue · Figure 15](images/watchmans-residue-15.png)

> **Answer:** `2025-08–20 10:14:27`

### Question 19

> **The attacker found a password from exfiltrated files, allowing him to move laterally further into CogWork-1 infrastructure. What are the credentials for Heisen-9-WS-6? (user:password)**

The investigation traced the exposed credential to a password database in the exfiltrated files. The sensitive values and screenshots are omitted here.

## Thanks For Reading! 🙌

Let’s keep in touch:

[**LinkedIn**](https://www.linkedin.com/in/amr-khaled-090253256/)

**Discord**: **bytesl4y3r**

my teammates:

[Loay Salah](https://medium.com/u/d18e9a6da5bf)

[Abdelrahman Malavi](https://medium.com/u/a9b04edbc26e)

[Ahmed Fawzy](https://medium.com/u/60104696b5bc)
