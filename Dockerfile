# Build Stage
FROM rust:1.82-slim-bookworm as builder

WORKDIR /usr/src/sentrix
COPY . .

# Install build dependencies
RUN apt-get update && apt-get install -y \
    pkg-config \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

RUN cargo build --release

# Final Stage
FROM debian:bookworm-slim

WORKDIR /usr/local/bin

# Install runtime dependencies
RUN apt-get update && apt-get install -y \
    ca-certificates \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /usr/src/sentrix/target/release/Sentrix /usr/local/bin/sentrix
COPY .env.example .env

EXPOSE 8080

CMD ["sentrix"]
