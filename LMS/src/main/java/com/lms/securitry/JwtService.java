package com.lms.securitry;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.lms.entity.User;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;


@Service
public class JwtService {
	
	private final SecretKey key;
	   private final long accessExpiration;
	    private final long refreshExpiration;
	    
	    
	    
	
	public JwtService(@Value ("${app.jwt.secret}") String secret, 
			 @Value("${app.jwt.access-expiration}") long accessExpiration,
			 @Value("${app.jwt.refresh-expiration}") long refreshExpiration) {
			super();
			this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
			this.accessExpiration = accessExpiration;
			this.refreshExpiration = refreshExpiration;
		}
	
	
	public String accessToken(User user) {
		return createToken(user, accessExpiration, "access");
	}

	
	public String refreshToken(User user) {
		return createToken(user, refreshExpiration, "refresh");
	}



	  private String createToken(User user, long expiration, String tokenType) {
	        Date now = new Date();
	        return Jwts.builder().setSubject(user.getEmail().toString())
	                .claim("token_type", tokenType)
	                .setIssuedAt(now).setExpiration(new Date(now.getTime() + expiration))
	                .signWith(key, SignatureAlgorithm.HS256).compact();
	    }
	  
	  
	  public String getEmail(String token) {
		 return Jwts.parserBuilder().setSigningKey(key).build()
				 .parseClaimsJws(token).getBody().getSubject(); 
	  }

	  public String getAccessEmail(String token) {
		  return getEmailForType(token, "access");
	  }

	  public String getRefreshEmail(String token) {
		  return getEmailForType(token, "refresh");
	  }

	  private String getEmailForType(String token, String expectedType) {
		  Claims claims = Jwts.parserBuilder().setSigningKey(key).build()
				  .parseClaimsJws(token).getBody();
		  if (!expectedType.equals(claims.get("token_type", String.class))) {
			  throw new JwtException("Invalid token type");
		  }
		  return claims.getSubject();
	  }

}
