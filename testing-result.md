# Task Management System (TMS) Load Testing Report

## Project Overview

The Task Management System (TMS) is a full-stack web application built using:

* Next.js frontend
* Node.js + Express backend
* Prisma ORM
* Role-based access system (Admin / Manager / Employee)

The purpose of this testing was to evaluate:

* backend stability
* concurrent user handling
* authentication scalability
* read-heavy workflow performance
* write-heavy workflow performance
* mixed-role traffic handling

---

# Testing Environment

Tests were executed locally using:

* k6 load testing tool
* Local backend server
* Seeded database with:

  * 100 employees
  * 10 managers
  * 500 tasks

---

# 1. Authentication Load Test

## Purpose

To test how the login system behaves when many users try to log in simultaneously.

This test focused on:

* password verification
* JWT token generation
* authentication stability

---

## Results

| Concurrent Users (VUs) | Avg Response Time | Req/s      | Failures |
| ---------------------- | ----------------- | ---------- | -------- |
| 10                     | ~390ms            | ~7 req/s   | 0%       |
| 25                     | ~1.9s             | ~8 req/s   | 0%       |
| 50                     | ~4.7s             | ~8 req/s   | 0%       |
| 75                     | ~7.2s             | ~8.7 req/s | ~1.2%    |
| 100                    | ~10s              | ~9 req/s   | ~6%      |

---

## Observations

* Login performance degraded significantly as concurrent users increased.
* Failures started appearing beyond 75 concurrent users.
* Authentication became the primary bottleneck under heavy load.
* Main likely cause is bcrypt password verification overhead.

---

# 2. Read-Heavy Workflow Test

## Purpose

To test dashboard-related APIs and database read performance.

The workflow simulated:

* login
* dashboard aggregate fetching
* recent tasks fetching
* users list fetching
* departments fetching

---

## Results

| Concurrent Users (VUs) | Avg Response Time | Req/s     | Failures |
| ---------------------- | ----------------- | --------- | -------- |
| 10                     | ~200ms            | ~27 req/s | 0%       |
| 25                     | ~497ms            | ~37 req/s | 0%       |
| 50                     | ~980ms            | ~43 req/s | 0%       |
| 75                     | ~1.47s            | ~45 req/s | 0%       |
| 100                    | ~1.93s            | ~47 req/s | 0%       |

---

## Observations

* Dashboard APIs remained stable under concurrent load.
* No failures were observed even at 100 concurrent users.
* Database read operations scaled reasonably well.
* Throughput increased steadily with concurrency.
* Read performance was significantly better than authentication performance.

---

# 3. Write-Heavy Workflow Test

## Purpose

To test database write performance and concurrent task operations.

The workflow simulated employees:

* logging in
* fetching their tasks
* updating task statuses
* adding task logs

---

## Results

| Concurrent Users (VUs) | Avg Response Time | Req/s     | Failures |
| ---------------------- | ----------------- | --------- | -------- |
| 25                     | ~757ms            | ~24 req/s | 0%       |
| 50                     | ~1.48s            | ~28 req/s | 0%       |
| 75                     | ~2.19s            | ~30 req/s | 0%       |
| 100                    | ~2.45s            | ~36 req/s | 0%       |

---

## Observations

* Backend remained stable even under concurrent write operations.
* No request failures were observed.
* Response times increased under higher load but remained operational.
* Task updates and log creation performed reasonably well.
* Database write handling was more stable than authentication handling.

---

# 4. Mixed-Role Traffic Simulation

## Purpose

To simulate realistic application usage with:

* Admins
* Managers
* Employees

all using the application simultaneously.

This included:

* dashboard usage
* task fetching
* task updates
* logs
* authentication

---

## Results

| Mixed Concurrent Users | Avg Response Time | Req/s     | Failures |
| ---------------------- | ----------------- | --------- | -------- |
| 65 Users               | ~2.27s            | ~25 req/s | ~10.37%  |

---

## Observations

* System remained operational under mixed-role activity.
* Some requests failed under realistic multi-role traffic.
* Connection closures and latency spikes were observed.
* Authentication overhead remained the primary scalability bottleneck.
* Backend resource saturation began appearing during simultaneous mixed-role activity.

---

# Overall Analysis

## Strengths

* Dashboard APIs scale reasonably well.
* Database read operations remained stable.
* Concurrent task updates handled successfully.
* Write-heavy workflows remained operational under significant load.
* Prisma queries performed reasonably well for current dataset size.

---

## Weaknesses

* Authentication performance degrades heavily under concurrency.
* Login endpoint is the primary bottleneck.
* Mixed-role traffic causes resource saturation under higher load.
* Some latency spikes become significant under heavier traffic.

---

# Realistic Capacity Estimate

| Concurrent Active Users | Expected Experience |
| ----------------------- | ------------------- |
| 10–25                   | Excellent           |
| 50                      | Good                |
| 75                      | Acceptable          |
| 100                     | Slower but usable   |
| Heavy mixed-role load   | Instability begins  |

---

# Final Conclusion

The application handled moderate concurrent usage successfully.

Read-heavy and write-heavy workflows remained stable even under increased load. However, authentication performance degraded significantly during concurrent login activity, and mixed-role traffic introduced noticeable instability.

The system is currently suitable for moderate internal team usage, but authentication optimization and further backend tuning would be required before supporting larger-scale production traffic.
