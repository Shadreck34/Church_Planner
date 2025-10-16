"""Local shim package so `import MySQLdb.constants` resolves to project-provided module
which re-exports pymysql.constants submodules. This file intentionally left minimal.
"""

__all__ = ['constants']
