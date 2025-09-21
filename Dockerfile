FROM golang:1.21-alpine 
RUN apk add --no-cache git 
WORKDIR /app 
COPY . . 
RUN go mod tidy 
RUN go build -o epusdt main.go 
EXPOSE 8000 
CMD ["./epusdt", "http", "start"] 
