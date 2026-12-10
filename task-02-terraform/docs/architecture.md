# Architecture

```mermaid
flowchart TB
  net([Approved networks]) -->|443| app
  igw[Internet Gateway]
  subgraph VPC 10.20.0.0/16
    subgraph AZ-a
      pubA[Public subnet]
      privA[Private subnet]
    end
    subgraph AZ-b
      pubB[Public subnet]
      privB[Private subnet]
    end
    app[App security group] -->|5432| db[(RDS PostgreSQL<br/>Multi-AZ, private, encrypted)]
  end
  pubA --- igw
  pubB --- igw
  db --- privA
  db --- privB
```
