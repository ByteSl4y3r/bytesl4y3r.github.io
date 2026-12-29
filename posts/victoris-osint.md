# IEEE Victoris 4.0 OSINT Finals

**IEEE Victoris 4.0** · 2025-09-26 · Amr Khaled (ByteSlayer) · [Original on Medium](https://medium.com/@amrk5204/ieee-victoris-4-0-ctf-2025-finals-osint-challenges-bb611d468602)

![Finals OSINT Challenges · Figure 1](images/victoris-osint-01.png)

Hi there! I’m glad to share that I managed to solve 2 out of 3 OSINT challenges in the finals of IEEE Mansoura Student Branch VICTORIS 4.0.

![Finals OSINT Challenges · Figure 2](images/victoris-osint-02.png)

![Domains of Deception](images/victoris-osint-03.png)

*Domains of Deception*

## Challenge Description

Whispers spread across the net: a phantom domain-smith forging shadows of giants. His masterpiece? `rnicrosoft[.]com` — a false mirror of trust, luring the careless. One careless step led hunters to his trail.

Follow the traces. Unmask the trickster. Gather his secrets.

## Flag parts

- First part (scammer name): the scammer’s real name.

- Second part (oldest domain): of the \>16,390 domains registered under the scammer’s name, identify the oldest domain registration (domain string only, e.g. `example[.]com`).

- Third part (leaks): how many data leaks (leaked datasets) were found associated with the scammer’s accounts? (a numeric count)

## Flag format

```text
IEEE{Real_Name,oldest.domain,Leakcount}
```

This challenge was based on a **phishing incident** where the attacker impersonated Microsoft using the domain `rnicrosoft[.]com` (notice the use of "rn" instead of "m").

### Step 1 · Identifying the domain owner

The first part of the flag required the real name of the scammer. Running a simple WHOIS lookup on the domain (via[whois.com](https://www.whois.com/whois/rnicrosoft.com)) revealed the registered owner’s details. From here, we extracted the scammer’s real name for the first flag component.

![Finals OSINT Challenges · Figure 4](images/victoris-osint-04.png)



So, we get the name of the attacker is ***Park HyungJin*** which is the first part of the flag and we got his email that could help us too:

Name: ***Park HyungJin***

### Step 2 · oldest domain

After extracting the **registrant’s name, Park HyungJin**, from the WHOIS lookup in Step 1, the next task was to identify the **oldest domain** he had registered.

To do this, we used a **Reverse WHOIS lookup** tool, which allows searching by registrant name instead of domain. Entering “Park HyungJin” returned more than **16,390 registered domains** associated with him.

![Finals OSINT Challenges · Figure 6](images/victoris-osint-06.png)

I performed a **Reverse WHOIS search** to enumerate domains registered under his name. One of the useful resources for this was **Whoisfreaks**, which provided historical WHOIS data and domain creation dates.

From the results, I found that the **oldest domain** registered to Park was:

- **Domain:** `wni.net`
- **Registration date:** `1995-10-24`

This domain serves as the **second part of the flag**.

> The remaining steps of this challenge involved exposed credentials. I’ve omitted those details and screenshots from this edition.

## Second challenge

## Description

In the dawn fog before battle, a pure evil rose, an evil that will touch the sky, the `KA-SAT` had been compromised, What began as legitimate commands became a destructive wiper.

Investigate this breach using your OSINT and Threat-Intel skills.

## Flag Parts

1. Consumer brand of the affected service.
1. The group responsible for the attack.
1. CRC32-b hash of the only string this wiper writes.
1. CRC32-b hash of all 8 targeted paths within the binary (comma separated, in the same order and palceholder within the binary).

**NOTE:** if the paths were: `/usr/bin/`, `/usr/sbin`, `/usr/tmp`, then the hash will be:

```text
CRC32("/usr/bin/,/usr/sbin,/usr/tmp")
```

## Flag Format

```text
IEEE{name,group,string_crc32,paths_crc32}
```

### Step 1 · Victim brand (name)

Using open-source reporting on the KA-SAT compromise and the affected consumer service, I identified the affected consumer brand as **Tooway**. This forms the first part of the flag.

![Finals OSINT Challenges · Figure 7](images/victoris-osint-07.png)

### Step 2 · Attribution (group)

To attribute the attack I reviewed public threat-intel reports, vendor advisories and technical writeups of the KA-SAT incident to determine the group responsible. from this article in [**European repository of Cyber Incidents (EROCI)**](https://eurepoc.eu/publication/major-cyber-incident-ka-sat-9a/)

![Finals OSINT Challenges · Figure 8](images/victoris-osint-08.png)

And I found the group responsible for the attack was ***Sandworm***

### Step 3 · Extract the only string the wiper writes (get the single string)

i found analysis of this attack at [**sentinelone**](https://www.sentinelone.com/labs/acidrain-a-modem-wiper-rains-down-on-europe/)and there was a sha2 of the file that performed the attack

![Finals OSINT Challenges · Figure 9](images/victoris-osint-09.png)

```text
sha256:9b4dfaca873961174ba935fddaf696145afe7bbf5734509f95feb54f3584fd9a
```

so i get this malware sample from malwre bazzar

![Finals OSINT Challenges · Figure 10](images/victoris-osint-10.png)

our mindset now to get the strings of this elf file so i open it in IDA to get the strings

![Finals OSINT Challenges · Figure 11](images/victoris-osint-11.png)

throw out the analysis i found that the only string written is “Look out!”

![Finals OSINT Challenges · Figure 12](images/victoris-osint-12.png)

so i used crc32.online to compute the crc of the string which was:

![Finals OSINT Challenges · Figure 13](images/victoris-osint-13.png)

for the third part of the flag : **3f2d5b79**

and for the final part we clearly saw the path’s the malware uses

```text
/dev/loopXX
/dev/sdXX
/dev/mtdXX
/dev/null
/dev/mtdblockXX
/dev/block/mtdblockXX
/dev/mmcblkXX
/dev/block/mmcblkXX
```

so i used the same crc tool:

![Finals OSINT Challenges · Figure 14](images/victoris-osint-14.png)

and the final part is 680afa6e

**the final flag is:**

```text
IEEE{Tooway,Sandworm,3f2d5b79,680afa6e}
```

Well done to all the teams! **Blue0ps** finished 5th in the competition. We see this as just another step forward, and we’re ready to aim even higher in the future.

![Finals OSINT Challenges · Figure 15](images/victoris-osint-15.png)

**Thanks for reading! 🙌**

Let’s keep in touch:

[**LinkedIn**](https://www.linkedin.com/in/amr-khaled-090253256/)

**Discord**: **bytesl4y3r**
