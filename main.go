package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"math"
	"net/http"
	"os"
	"path/filepath"
)

type calculateRequest struct {
	A         float64 `json:"a"`
	B         float64 `json:"b"`
	Operation string  `json:"operation"`
}

type calculateResponse struct {
	Result float64 `json:"result,omitempty"`
	Error  string  `json:"error,omitempty"`
}

func main() {
	mux := http.NewServeMux()

	staticDir := filepath.Join("web")
	mux.Handle("/", http.FileServer(http.Dir(staticDir)))
	mux.HandleFunc("/api/calculate", calculateHandler)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	addr := fmt.Sprintf(":%s", port)
	log.Printf("calculator server listening on %s", addr)
	if err := http.ListenAndServe(addr, mux); err != nil {
		log.Fatal(err)
	}
}

func calculateHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")

	if r.Method != http.MethodPost {
		w.WriteHeader(http.StatusMethodNotAllowed)
		_ = json.NewEncoder(w).Encode(calculateResponse{Error: "method not allowed"})
		return
	}

	var req calculateRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(calculateResponse{Error: "invalid JSON payload"})
		return
	}

	result, err := calculate(req)
	if err != nil {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(calculateResponse{Error: err.Error()})
		return
	}

	_ = json.NewEncoder(w).Encode(calculateResponse{Result: result})
}

func calculate(req calculateRequest) (float64, error) {
	switch req.Operation {
	case "+":
		return req.A + req.B, nil
	case "-":
		return req.A - req.B, nil
	case "*":
		return req.A * req.B, nil
	case "/":
		if req.B == 0 {
			return 0, errors.New("division by zero")
		}
		return req.A / req.B, nil
	case "%":
		if req.B == 0 {
			return 0, errors.New("division by zero")
		}
		return math.Mod(req.A, req.B), nil
	default:
		return 0, errors.New("unsupported operation")
	}
}
