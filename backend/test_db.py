import psycopg2
try:
    psycopg2.connect('postgresql://postgres:postgres@localhost:5433/porteria_sena')
    print("Success")
except Exception as e:
    print(type(e), str(e))
