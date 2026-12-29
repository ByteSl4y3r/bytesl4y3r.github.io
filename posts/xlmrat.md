# XLMRat

**CyberDefenders** · 2026-06-13 · Amr Khaled (ByteSlayer) · [Original on Medium](https://medium.com/@amrk5204/xlmrat-lab-writeup-cyberdefenders-3dbcfd60264b)

![XLMRat · Figure 1](images/xlmrat-01.jpeg)

[Open the CyberDefenders lab](https://cyberdefenders.org/blueteam-ctf-challenges/xlmrat/)

## Scenario

A compromised machine has been flagged due to suspicious network traffic. Your task is to analyze the PCAP file to determine the attack method, identify any malicious payloads, and trace the timeline of events. Focus on how the attacker gained access, what tools or techniques were used, and how the malware operated post-compromise.

## Question 1

> **The attacker successfully executed a command to download the first stage of the malware. What is the URL from which the first malware stage was installed?**

first we will search in the http packets so we filter with **http.request** to found:

![XLMRat · Figure 2](images/xlmrat-02.png)

we found only two requests so we use the **follow http** to find what the content of the packets and i found this script

> This edition omits the raw script excerpts. The investigation notes below describe the evidence.

By filtering for HTTP packets in Wireshark and following the HTTP stream of a suspicious POST request, we recovered an obfuscated VBScript payload. Upon analysis, the script concatenates an array of string fragments into a PowerShell command that downloads the first stage of the malware from `http://45.126.209.4:222/mdm[.]jpg`

> **Answer:** `http://45.126.209.4:222/mdm.jpg`

## Question 2

> **Which hosting provider owns the associated IP address?**

by searching the IP `45.126.209.4`in [Whois](https://www.whois.com/whois/45.126.209.4)we can find the provider

![XLMRat · Figure 3](images/xlmrat-03.png)

> **Answer: reliableSite.net**

## Question 3

> **By analyzing the malicious scripts, two payloads were identified: a loader and a secondary executable. What is the SHA256 of the malware executable?**

we go back to the second packet we found in Wireshark :

I calculated the SHA-256 hashes of both files from the capture.

![XLMRat · Figure 4](images/xlmrat-04.png)

> **Answer:1EB7B02E18F67420F42B1D94E74F3B6289D92672A0FB1786C30C03D68E81D798**

## Question 4

> **What is the malware family label based on Alibaba?**

we can use the sha256 and search for any details about this exe

so we hit the search in [**virus total**](https://www.virustotal.com/gui/file/1eb7b02e18f67420f42b1d94e74f3b6289d92672a0fb1786c30c03d68e81d798/detection)

![XLMRat · Figure 5](images/xlmrat-05.png)

> **Answer: Asyncrat**

## Question 5

> **What is the timestamp of the malware’s creation?**

from [**virus total**](https://www.virustotal.com/gui/file/1eb7b02e18f67420f42b1d94e74f3b6289d92672a0fb1786c30c03d68e81d798/detection) again we can find the creation date

![XLMRat · Figure 6](images/xlmrat-06.png)

> **Answer:2023–10–30 15:08**

## Question 6

> **Which LOLBin is leveraged for stealthy process execution in this script? Provide the full path.**

## What is a LOLBin?

**Living-off-the-Land Binaries (LOLBins)** are legitimate executables already shipped with Windows. They are signed by Microsoft and normally used for administrative or system functions. However, adversaries often abuse these binaries to perform malicious tasks such as payload execution, file downloads, persistence, or lateral movement.

The key advantage for attackers is **stealth**: because **LOLBins** are trusted and commonly executed, their abuse allows malware to blend into normal system activity and evade basic security detections.

## How the Script Uses a LOLBin

The script points to a Windows utility.

The path is deliberately obfuscated with extra `#` characters that are stripped before execution. Once resolved, it points to:

```text
C:\Windows\Microsoft.NET\Framework\v4.0.30319\RegSvcs.exe
```

The script then loads a malicious assembly into memory (`$pe`) and uses **RegSvcs.exe** to execute it indirectly. This allows the attacker’s code to run under the context of a legitimate Windows utility, rather than being launched directly as a suspicious executable.

> **Answer:** `C:\Windows\Microsoft.NET\Framework\v4.0.30319\RegSvcs.exe`

## Question 7

> **The script is designed to drop several files. List the names of the files dropped by the script.**

From the code we see three **file write operations** using `[IO.File]::WriteAllText`. Each time, a different file is created in `C:\Users\Public\`:

1. `Conted.ps1` – a PowerShell script containing the decoded payload and persistence logic.
1. `Conted.bat` – a batch wrapper that runs the PowerShell script with hidden execution policy bypass.
1. `Conted.vbs` – a VBScript wrapper that silently executes the batch file.

> **Answer:Conted.vbs,Conted.ps1,Conted.bat**

## Thanks for reading
