# WebStrike

**CyberDefenders** · 2025-06-15 · Amr Khaled (ByteSlayer) · [Original on Medium](https://medium.com/@amrk5204/webstrike-blue-team-lab-cyberdefenders-baae354a0eac)

![WebStrike · Figure 1](images/webstrike-01.jpeg)

[**https://cyberdefenders.org/blueteam-ctf-challenges/webstrike/**](https://cyberdefenders.org/blueteam-ctf-challenges/webstrike/)

## Scenario

> A suspicious file was identified on a company web server, raising alarms within the intranet. The Development team flagged the anomaly, suspecting potential malicious activity. To address the issue, the network team captured critical network traffic and prepared a PCAP file for review.  
> Your task is to analyze the provided PCAP file to uncover how the file appeared and determine the extent of any unauthorized activity.

Tools:

- **Snort**
- **Wireshark**

First we start by unzipping the file to start the investigation of the pcap file we have .

## Question 1

> **Identifying the geographical origin of the attack helps in implementing geo-blocking measures and analyzing threat intelligence. From which city did the attack originate?**

so we need to identify the malicious IP and find it’s geographical location.

![WebStrike · Figure 2](images/webstrike-02.png)

I used snort to to analyze the traffic from the file `c116-WebStrike.pcap` using:

- the rules in `snort3-community.rules`
- the configuration file `snort.lua`
- logs and alerts written to `/var/log/snort/`
- using the fast alert format for easier reading

![WebStrike · Figure 3](images/webstrike-03.png)

Snort detected **HTTP access to a vulnerable PHP file** (`upload.php`) in a **Mambo** web application. and the source IP is **117.11.88.124.**

![WebStrike · Figure 4](images/webstrike-04.png)

Then i used **What Is My IP** to find the geolocation of the Attacker.

## Question 2

> **Knowing the attacker’s User-Agent assists in creating robust filtering rules. What’s the attacker’s Full User-Agent?**

![WebStrike · Figure 5](images/webstrike-05.png)

To get the user agent we go to **Wireshark** then we view the details of any **HTTP** packet.

![WebStrike · Figure 6](images/webstrike-06.png)

Then we found the User-Agent we need.

## Question 3

> **We need to determine if any vulnerabilities were exploited. What is the name of the malicious web shell that was successfully uploaded?**

To determine if any vulnerabilities were exploited and identify the name of the malicious web shell by applying this filter:

```text
http.request.method == "GET"
```

![WebStrike · Figure 7](images/webstrike-07.png)

We notice there is a malicious packet which contain a web shell.

```text
GET /reviews/uploads/image.jpg.php HTTP/1.1
```

### Why this is suspicious

- The filename `image.jpg.php` uses **double extensions**, a common evasion trick to bypass insecure upload filters that check for image extensions like `.jpg`.

## Question 4

> **Identifying the directory where uploaded files are stored is crucial for locating the vulnerable page and removing any malicious files. Which directory is used by the website to store the uploaded files?**

we can find the answer of this question in the previous one.

## Question 5

> **Which port, opened on the attacker’s machine, was targeted by the malicious web shell for establishing unauthorized outbound communication?**

The port opened on the attacker’s machine that was targeted by the web shell is:

**8080**

## Question 6

> **Recognizing the significance of compromised data helps prioritize incident response actions. Which file was the attacker attempting to exfiltrate?**

![WebStrike · Figure 8](images/webstrike-08.png)

Now we need to follow the packet; we know that is where the attack began, by using follow TCP stream

![WebStrike · Figure 9](images/webstrike-09.png)

Next, we examine the traffic to determine the attacker’s actions

![check the “cat” command](images/webstrike-10.png)

*check the “cat” command*

This suggests that the attacker may have leveraged weak permissions or exploited a flaw in the system.

Thanks for reading
