# Build HAVEN from source, pinned to a release tag.
# HAVEN's lmdb backend uses cgo, so CGO must be enabled with a C toolchain present.
ARG HAVEN_VERSION=v1.2.2

FROM golang:1.24-bookworm AS build
ARG HAVEN_VERSION
WORKDIR /src
RUN git clone --depth 1 --branch "${HAVEN_VERSION}" https://github.com/barrydeen/haven.git .
ENV CGO_ENABLED=1
RUN go build -trimpath -ldflags "-s -w" -o /out/haven . \
  && mkdir -p /out/defaults \
  && cp relays_import.example.json /out/defaults/relays_import.json \
  && cp relays_blastr.example.json /out/defaults/relays_blastr.json

FROM debian:bookworm-slim
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# HAVEN binary, its read-only web assets, and seed copies of the JSON list files.
COPY --from=build /out/haven /usr/local/bin/haven
COPY --from=build /src/templates /opt/haven/templates
COPY --from=build /out/defaults /opt/haven/defaults

# Entrypoint wires the read-only assets into the data volume and seeds required files.
COPY docker/haven-start.sh /usr/local/bin/haven-start.sh
RUN chmod +x /usr/local/bin/haven-start.sh

WORKDIR /data
EXPOSE 3355
CMD ["/usr/local/bin/haven-start.sh"]
