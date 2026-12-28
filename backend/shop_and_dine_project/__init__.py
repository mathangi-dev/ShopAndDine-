import pymysql

# Use pure-Python PyMySQL driver as MySQLdb so Django works seamlessly with MySQL
# across Windows, macOS, and Linux without requiring native C build tools.
pymysql.install_as_MySQLdb()
